-- NOT A MIGRATION: kept for reference. Do not run as is: its access rules would
-- undo the lock-down in database_scripts/secure_access.sql.
-- =============================================================
-- Dinanath & Sons — full schema migration
-- Idempotent: safe to run multiple times. Paste into Supabase
-- SQL Editor (or psql against the project) and execute.
-- =============================================================

-- ----- Extensions -------------------------------------------------
create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- ----- updated_at trigger function -------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- =============================================================
-- PRODUCTS
-- =============================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

alter table public.products
  add column if not exists name                 text        not null default '',
  add column if not exists description          text        not null default '',
  add column if not exists category             text        not null default 'Tools',
  add column if not exists retail_price         numeric     not null default 0,
  add column if not exists wholesale_price      numeric     not null default 0,
  add column if not exists wholesale_moq        integer     not null default 1,
  add column if not exists quantity             integer     not null default 0,
  add column if not exists in_stock             boolean     not null default true,
  add column if not exists sku                  text,
  add column if not exists slug                 text,
  add column if not exists brand                text        not null default '',
  add column if not exists model_number         text        not null default '',
  add column if not exists weight               text        not null default '',
  add column if not exists dimensions           jsonb       not null default '{}'::jsonb,
  add column if not exists warranty_info        text        not null default '',
  add column if not exists image                text        not null default '',
  add column if not exists image_url            text,
  add column if not exists primary_image        text,
  add column if not exists gallery              jsonb       not null default '[]'::jsonb,
  add column if not exists video_url            text        not null default '',
  add column if not exists features             jsonb       not null default '[]'::jsonb,
  add column if not exists specifications       jsonb       not null default '{}'::jsonb,
  add column if not exists variants             jsonb       not null default '[]'::jsonb,
  add column if not exists variant_type         text        not null default 'Size',
  add column if not exists reviews              jsonb       not null default '[]'::jsonb,
  -- SEO
  add column if not exists meta_title           text        not null default '',
  add column if not exists meta_description     text        not null default '',
  add column if not exists meta_keywords        text        not null default '',
  add column if not exists seo_title            text        not null default '',
  add column if not exists seo_description      text        not null default '',
  add column if not exists seo_keywords         text        not null default '',
  add column if not exists canonical_url        text        not null default '',
  add column if not exists og_image_url         text        not null default '',
  add column if not exists noindex              boolean     not null default false,
  -- Commerce flags
  add column if not exists is_price_on_request  boolean     not null default false,
  add column if not exists featured_on_hero     boolean     not null default false,
  add column if not exists low_stock_threshold  integer     not null default 5,
  add column if not exists reorder_quantity     integer     not null default 10,
  -- Lifecycle
  add column if not exists is_deleted           boolean     not null default false,
  add column if not exists deleted_at           timestamptz,
  add column if not exists updated_at           timestamptz not null default now();

create unique index if not exists products_slug_key on public.products (slug) where slug is not null;
create index        if not exists products_category_idx         on public.products (category);
create index        if not exists products_in_stock_idx         on public.products (in_stock);
create index        if not exists products_sku_idx              on public.products (sku);
create index        if not exists products_name_trgm_idx        on public.products using gin (name gin_trgm_ops);
create index        if not exists products_specs_slug_idx       on public.products ((specifications->>'slug'));

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- =============================================================
-- CATEGORIES (used by admin dropdowns)
-- =============================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text unique,
  description text default '',
  image text default '',
  sort_order integer default 0,
  created_at timestamptz not null default now()
);

-- =============================================================
-- ORDERS
-- =============================================================
create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now()
);

alter table public.orders
  add column if not exists customer_name     text not null default '',
  add column if not exists customer_email    text not null default '',
  add column if not exists customer_phone    text not null default '',
  add column if not exists shipping_address  text not null default '',
  add column if not exists pincode           text,
  add column if not exists total_amount      numeric not null default 0,
  add column if not exists discount_amount   numeric not null default 0,
  add column if not exists coupon_code       text,
  add column if not exists status            text not null default 'pending',
  add column if not exists payment_status    text not null default 'pending',
  add column if not exists payment_method    text not null default 'whatsapp',
  add column if not exists type              text not null default 'retail',
  add column if not exists notes             text,
  add column if not exists courier_name      text,
  add column if not exists courier_rate      numeric,
  add column if not exists tracking_number   text,
  add column if not exists items_snapshot    jsonb       not null default '[]'::jsonb,
  add column if not exists updated_at        timestamptz not null default now();

create index if not exists orders_status_idx     on public.orders (status);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_email_idx      on public.orders (customer_email);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- =============================================================
-- ORDER_ITEMS
-- =============================================================
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id text,
  product_name text not null default '',
  variant_name text,
  quantity integer not null default 1,
  price numeric not null default 0,
  subtotal numeric not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_idx   on public.order_items (order_id);
create index if not exists order_items_product_idx on public.order_items (product_id);

-- =============================================================
-- CUSTOMERS (admin CRM)
-- =============================================================
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  email text unique,
  phone text,
  type text not null default 'Retail',
  address text default '',
  pincode text,
  notes text,
  total_orders integer not null default 0,
  total_spent numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_customers_updated_at on public.customers;
create trigger trg_customers_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

-- =============================================================
-- COUPONS
-- =============================================================
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null default 'percentage',
  discount_value numeric not null default 0,
  min_order_value numeric not null default 0,
  max_uses integer,
  usage_count integer not null default 0,
  valid_from timestamptz,
  valid_until timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.increment_coupon_usage_by_code(code text)
returns void language sql as $$
  update public.coupons set usage_count = usage_count + 1 where coupons.code = increment_coupon_usage_by_code.code;
$$;

-- =============================================================
-- URL REDIRECTS (legacy slug → canonical)
-- =============================================================
create table if not exists public.redirects (
  source_path text primary key,
  destination_path text not null,
  status_code integer not null default 301,
  created_at timestamptz not null default now()
);

-- =============================================================
-- AUDIT LOGS
-- =============================================================
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_email text,
  action text,
  resource_type text,
  resource_id text,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_resource_idx on public.audit_logs (resource_type, created_at desc);

-- =============================================================
-- ROW LEVEL SECURITY
-- Public read for storefront; anon can place an order; only service
-- role can mutate catalog or read orders/customers.
-- =============================================================

-- PRODUCTS: public read, admin-only write
alter table public.products enable row level security;
drop policy if exists products_public_read   on public.products;
drop policy if exists products_service_write on public.products;
create policy products_public_read   on public.products for select using (true);
create policy products_service_write on public.products for all
  using    (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- CATEGORIES: public read, admin write
alter table public.categories enable row level security;
drop policy if exists categories_public_read on public.categories;
drop policy if exists categories_service_write on public.categories;
create policy categories_public_read   on public.categories for select using (true);
create policy categories_service_write on public.categories for all
  using    (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- ORDERS: anon can INSERT (place order), only service can read/update
alter table public.orders enable row level security;
drop policy if exists orders_anon_insert    on public.orders;
drop policy if exists orders_service_read   on public.orders;
drop policy if exists orders_service_update on public.orders;
create policy orders_anon_insert    on public.orders for insert with check (true);
create policy orders_service_read   on public.orders for select using (auth.role() = 'service_role');
create policy orders_service_update on public.orders for update
  using    (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- ORDER_ITEMS: same as orders
alter table public.order_items enable row level security;
drop policy if exists order_items_anon_insert  on public.order_items;
drop policy if exists order_items_service_read on public.order_items;
create policy order_items_anon_insert  on public.order_items for insert with check (true);
create policy order_items_service_read on public.order_items for select using (auth.role() = 'service_role');

-- CUSTOMERS: admin-only
alter table public.customers enable row level security;
drop policy if exists customers_service_all on public.customers;
create policy customers_service_all on public.customers for all
  using    (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- COUPONS: public read of active coupons; admin writes
alter table public.coupons enable row level security;
drop policy if exists coupons_public_read   on public.coupons;
drop policy if exists coupons_service_write on public.coupons;
create policy coupons_public_read   on public.coupons for select using (active = true);
create policy coupons_service_write on public.coupons for all
  using    (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- REDIRECTS: public read, admin write
alter table public.redirects enable row level security;
drop policy if exists redirects_public_read   on public.redirects;
drop policy if exists redirects_service_write on public.redirects;
create policy redirects_public_read   on public.redirects for select using (true);
create policy redirects_service_write on public.redirects for all
  using    (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- AUDIT_LOGS: admin-only (service role writes via the API route)
alter table public.audit_logs enable row level security;
drop policy if exists audit_logs_service_all on public.audit_logs;
create policy audit_logs_service_all on public.audit_logs for all
  using    (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- =============================================================
-- Backfill: copy slug/meta from specifications JSONB into their
-- own real columns (one-off; safe to re-run).
-- =============================================================
update public.products
   set slug = coalesce(nullif(slug, ''), specifications->>'slug')
 where (slug is null or slug = '')
   and specifications ? 'slug';

update public.products
   set meta_title       = coalesce(nullif(meta_title, ''),       specifications->>'seo_title'),
       meta_description = coalesce(nullif(meta_description, ''), specifications->>'seo_description'),
       meta_keywords    = coalesce(nullif(meta_keywords, ''),    specifications->>'seo_keywords')
 where specifications ?| array['seo_title','seo_description','seo_keywords'];

-- =============================================================
-- Done. Reload the PostgREST schema cache so the API sees the
-- new columns immediately (no restart needed).
-- =============================================================
notify pgrst, 'reload schema';
