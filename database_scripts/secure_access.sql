-- Locks down the database. Run once in Supabase > SQL Editor, AFTER the website
-- code that goes with it is live and admin Google sign-in works.
-- Safe to run again. Everything happens in one transaction: all or nothing.
--
-- Kept out of supabase/migrations on purpose so it never runs by itself.

begin;

-- The admin is this address, signed in through Google (same rule as lib/admin.ts).
create or replace function public.is_admin()
returns boolean
language sql stable
set search_path = ''
as $$
    select lower(coalesce(auth.jwt() ->> 'email', '')) = 'ajayabhay12872@gmail.com'
       and coalesce(auth.jwt() -> 'app_metadata' -> 'providers', '[]'::jsonb) ? 'google'
$$;

-- Turn on row-level security and remove every existing rule on these tables,
-- because one leftover "allow all" rule would undo the new ones.
do $$
declare
    t text;
    p record;
begin
    foreach t in array array[
        'products', 'categories', 'blog_posts', 'homepage_banners', 'announcements',
        'featured_collections', 'navigation_pages', 'marketing_popups', 'redirects',
        'site_settings', 'coupons', 'orders', 'order_items', 'reviews', 'wishlist',
        'profiles', 'customers', 'admin_sessions', 'audit_logs', 'newsletter_subscribers',
        'contact_messages', 'customer_quotes', 'customer_activities'
    ] loop
        if to_regclass('public.' || t) is null then continue; end if;
        execute format('alter table public.%I enable row level security', t);
        for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
            execute format('drop policy %I on public.%I', p.policyname, t);
        end loop;
        -- The admin can do everything.
        execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    end loop;

    -- Shop content anyone may read.
    foreach t in array array[
        'products', 'categories', 'blog_posts', 'homepage_banners', 'announcements',
        'featured_collections', 'navigation_pages', 'marketing_popups', 'redirects',
        'site_settings', 'reviews'
    ] loop
        if to_regclass('public.' || t) is null then continue; end if;
        execute format('create policy public_read on public.%I for select using (true)', t);
    end loop;

    -- Forms visitors submit but must not read back.
    foreach t in array array['newsletter_subscribers', 'contact_messages'] loop
        if to_regclass('public.' || t) is null then continue; end if;
        execute format('create policy public_insert on public.%I for insert with check (true)', t);
    end loop;
end $$;

create policy public_read_active on public.coupons
    for select using (coalesce((to_jsonb(coupons) ->> 'active')::boolean, true));

-- Orders: anyone may place one (unpaid and pending only); only the owner can read it.
create policy place_order on public.orders
    for insert with check (
        coalesce(to_jsonb(orders) ->> 'status', 'pending') = 'pending'
        and coalesce(to_jsonb(orders) ->> 'payment_status', 'pending') = 'pending'
    );
create policy read_own_orders on public.orders
    for select to authenticated
    using (lower(customer_email) = lower(auth.jwt() ->> 'email'));

create policy add_order_items on public.order_items for insert with check (true);
create policy read_own_order_items on public.order_items
    for select to authenticated
    using (exists (
        select 1 from public.orders o
        where o.id = order_items.order_id and lower(o.customer_email) = lower(auth.jwt() ->> 'email')
    ));

-- Reviews: cannot post as someone else, or claim "verified purchase" without one.
create policy add_review on public.reviews
    for insert with check (
        (user_id is null or user_id::text = auth.uid()::text)
        and (
            not coalesce(is_verified, false)
            or exists (
                select 1 from public.orders o
                join public.order_items i on i.order_id = o.id
                where lower(o.customer_email) = lower(auth.jwt() ->> 'email')
                  and i.product_id::text = reviews.product_id::text
            )
        )
    );

create policy own_wishlist on public.wishlist
    for all to authenticated
    using (user_id::text = auth.uid()::text)
    with check (user_id::text = auth.uid()::text);

create policy read_own_profile on public.profiles
    for select to authenticated using (id::text = auth.uid()::text);
create policy create_own_profile on public.profiles
    for insert to authenticated with check (id::text = auth.uid()::text);
create policy update_own_profile on public.profiles
    for update to authenticated
    using (id::text = auth.uid()::text)
    with check (id::text = auth.uid()::text);

-- Order tracking for guests: returns an order only when both the reference and
-- the email or phone match. Runs with owner rights, so it checks both itself.
create or replace function public.track_order(p_ref text, p_contact text)
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
declare
    v_ref     text := lower(trim(coalesce(p_ref, '')));
    v_contact text := lower(trim(coalesce(p_contact, '')));
    v_digits  text := regexp_replace(coalesce(p_contact, ''), '\D', '', 'g');
    v_order   jsonb;
begin
    -- Short or wildcard references would let one contact fish for orders.
    if length(v_ref) < 8 or v_ref !~ '^[a-z0-9-]+$' then
        return null;
    end if;

    select to_jsonb(o) into v_order
    from public.orders o
    where (
            left(o.id::text, length(v_ref)) = v_ref
            or position('display id: ' || v_ref in lower(coalesce(to_jsonb(o) ->> 'notes', ''))) > 0
          )
      and (
            lower(o.customer_email) = v_contact
            or (length(v_digits) >= 10
                and position(v_digits in regexp_replace(coalesce(o.customer_phone, ''), '\D', '', 'g')) > 0)
          )
    order by o.created_at desc
    limit 1;

    if v_order is null then
        return null;
    end if;

    return v_order || jsonb_build_object('order_items', coalesce(
        (select jsonb_agg(to_jsonb(i)) from public.order_items i where i.order_id::text = v_order ->> 'id'),
        '[]'::jsonb
    ));
end;
$$;
revoke all on function public.track_order(text, text) from public;
grant execute on function public.track_order(text, text) to anon, authenticated;

-- Uploaded images: anyone may view, only the admin may add, change or delete.
do $$
declare
    p record;
begin
    if to_regclass('storage.objects') is null then return; end if;
    for p in select policyname from pg_policies where schemaname = 'storage' and tablename = 'objects' loop
        execute format('drop policy %I on storage.objects', p.policyname);
    end loop;
    create policy public_read on storage.objects for select using (true);
    create policy admin_all on storage.objects for all to authenticated
        using (public.is_admin()) with check (public.is_admin());
end $$;

commit;
