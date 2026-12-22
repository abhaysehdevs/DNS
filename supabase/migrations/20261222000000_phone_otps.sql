-- Durable storage for phone OTPs and send rate limiting.
-- Only the server (service role) may touch these tables and functions.

create table if not exists public.phone_otps (
    phone      text primary key,
    code_hash  text not null,
    expires_at timestamptz not null,
    attempts   integer not null default 0
);

create table if not exists public.phone_otp_sends (
    id      bigint generated always as identity primary key,
    phone   text not null,
    ip_hash text not null,
    sent_at timestamptz not null default now()
);

create index if not exists phone_otp_sends_phone_idx on public.phone_otp_sends (phone, sent_at);
create index if not exists phone_otp_sends_ip_idx on public.phone_otp_sends (ip_hash, sent_at);
create index if not exists phone_otp_sends_sent_at_idx on public.phone_otp_sends (sent_at);

-- RLS on with no policies: anon and authenticated get nothing.
alter table public.phone_otps enable row level security;
alter table public.phone_otp_sends enable row level security;

revoke all on public.phone_otps, public.phone_otp_sends from anon, authenticated;
grant select, insert, update, delete on public.phone_otps, public.phone_otp_sends to service_role;

-- Records a send and stores the new code if the limits allow it.
-- Returns 0 on success, otherwise the number of seconds to wait.
-- Limits: 1 per 60s and 5 per hour per phone, 20 per hour per IP.
create or replace function public.request_phone_otp(p_phone text, p_ip_hash text, p_code_hash text)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
    v_now    timestamptz;
    v_count  integer;
    v_oldest timestamptz;
    v_latest timestamptz;
begin
    -- Serialise concurrent requests so they cannot slip past the limits.
    perform pg_advisory_xact_lock(hashtextextended('otp-ip:' || p_ip_hash, 0));
    perform pg_advisory_xact_lock(hashtextextended('otp-phone:' || p_phone, 0));
    v_now := clock_timestamp();

    delete from public.phone_otp_sends where sent_at < v_now - interval '1 hour';
    delete from public.phone_otps where expires_at < v_now - interval '1 hour';

    select count(*), min(sent_at), max(sent_at) into v_count, v_oldest, v_latest
    from public.phone_otp_sends where phone = p_phone;

    if v_latest > v_now - interval '60 seconds' then
        return greatest(1, ceil(extract(epoch from v_latest + interval '60 seconds' - v_now))::integer);
    end if;
    if v_count >= 5 then
        return greatest(1, ceil(extract(epoch from v_oldest + interval '1 hour' - v_now))::integer);
    end if;

    select count(*), min(sent_at) into v_count, v_oldest
    from public.phone_otp_sends where ip_hash = p_ip_hash;

    if v_count >= 20 then
        return greatest(1, ceil(extract(epoch from v_oldest + interval '1 hour' - v_now))::integer);
    end if;

    insert into public.phone_otp_sends (phone, ip_hash, sent_at) values (p_phone, p_ip_hash, v_now);

    insert into public.phone_otps (phone, code_hash, expires_at, attempts)
    values (p_phone, p_code_hash, v_now + interval '10 minutes', 0)
    on conflict (phone) do update
        set code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0;

    return 0;
end;
$$;

-- Checks a code. The row lock makes the attempt limit hold under concurrency,
-- and a correct code can only be used once.
create or replace function public.verify_phone_otp(p_phone text, p_code_hash text)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
    v_row public.phone_otps%rowtype;
begin
    select * into v_row from public.phone_otps where phone = p_phone for update;

    if not found then
        return 'missing';
    end if;
    if v_row.expires_at < clock_timestamp() then
        delete from public.phone_otps where phone = p_phone;
        return 'expired';
    end if;
    -- The row is kept when locked so later guesses keep getting the same answer.
    if v_row.attempts >= 5 then
        return 'locked';
    end if;
    if v_row.code_hash = p_code_hash then
        delete from public.phone_otps where phone = p_phone;
        return 'ok';
    end if;

    update public.phone_otps set attempts = attempts + 1 where phone = p_phone;
    return 'incorrect';
end;
$$;

revoke all on function public.request_phone_otp(text, text, text) from public, anon, authenticated;
revoke all on function public.verify_phone_otp(text, text) from public, anon, authenticated;
grant execute on function public.request_phone_otp(text, text, text) to service_role;
grant execute on function public.verify_phone_otp(text, text) to service_role;
