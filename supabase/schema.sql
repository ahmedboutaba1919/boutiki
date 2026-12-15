-- ============================================================================
-- BOUTIKI - Schéma PostgreSQL complet pour Supabase
-- Inclut : 11 tables, relations, index, fonctions, triggers, RLS et Storage
-- ============================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. FONCTIONS UTILITAIRES
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 2. TABLES PRINCIPALES
-- ============================================================================

-- 2.1 Profiles (lié à auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  phone text,
  role text not null default 'vendor' check (role in ('vendor', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Création automatique du profil lors de l'inscription Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    'vendor'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2.2 Stores (1 boutique par vendeur)
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text default '',
  description_ar text default '',
  logo_url text,
  banner_url text,
  primary_color text not null default '#D4AF37',
  theme_universe text not null default 'parfum_oud_luxe',
  whatsapp_number text not null default '',
  whatsapp_template text not null default E'Bonjour {store_name} 👋\nNouvelle commande #{order_number}\n\n📦 Produits :\n{items}\n\n💰 Sous-total : {subtotal}\n🚚 Livraison ({governorate}) : {delivery_fee}\n{discount_line}✅ Total : {total}\n\n👤 Client : {customer_name}\n📞 Téléphone : {customer_phone}\n📍 Adresse : {address}, {governorate}\n{note_line}',
  instagram_url text,
  facebook_url text,
  customization jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  trial_ends_at timestamptz not null default (now() + interval '15 days'),
  plan_expires_at timestamptz,
  onboarding_completed boolean not null default false,
  delivery_mode text not null default 'fixed' check (delivery_mode in ('fixed', 'by_governorate')),
  default_delivery_fee numeric(10, 2) not null default 7.00 check (default_delivery_fee >= 0),
  free_delivery_threshold numeric(10, 2) check (free_delivery_threshold is null or free_delivery_threshold >= 0),
  order_counter integer not null default 1000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and length(slug) between 3 and 50)
);

-- Assure l'ajout sur une base existante
alter table public.stores
  add column if not exists customization jsonb not null default '{}'::jsonb;

create index if not exists idx_stores_slug on public.stores(slug);
create index if not exists idx_stores_owner_id on public.stores(owner_id);
create index if not exists idx_stores_plan on public.stores(plan);

create trigger trg_stores_updated_at
  before update on public.stores
  for each row execute function public.set_updated_at();

-- Helper RLS pour vérifier la propriété d'une boutique
create or replace function public.is_store_owner(p_store_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.stores
    where id = p_store_id
      and owner_id = auth.uid()
  );
$$;

-- 2.3 Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  name_ar text,
  slug text not null,
  icon text,
  description text default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique(store_id, slug)
);

alter table public.categories
  add column if not exists icon text,
  add column if not exists description text default '';

create index if not exists idx_categories_store_id on public.categories(store_id);

-- 2.4 Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  name_ar text,
  description text default '',
  description_ar text default '',
  price numeric(10, 2) not null check (price >= 0),
  compare_at_price numeric(10, 2) check (compare_at_price is null or compare_at_price >= 0),
  stock integer check (stock is null or stock >= 0),
  track_stock boolean not null default false,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  badge_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products
  add column if not exists is_featured boolean not null default false,
  add column if not exists badge_text text;

create index if not exists idx_products_store_id on public.products(store_id);
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_active on public.products(store_id, is_active);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 2.5 Product Images (jusqu'à 5 photos par produit)
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_images_product_id on public.product_images(product_id);
create index if not exists idx_product_images_store_id on public.product_images(store_id);

-- 2.6 Product Variants (taille, couleur, etc.)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  value text not null,
  price_adjustment numeric(10, 2) not null default 0.00,
  stock integer check (stock is null or stock >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_product_variants_product_id on public.product_variants(product_id);
create index if not exists idx_product_variants_store_id on public.product_variants(store_id);

-- 2.7 Promo Codes (Plan Pro)
create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  code text not null,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(10, 2) not null check (discount_value > 0),
  expires_at timestamptz,
  max_uses integer check (max_uses is null or max_uses > 0),
  uses_count integer not null default 0 check (uses_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(store_id, code)
);

create index if not exists idx_promo_codes_store_code on public.promo_codes(store_id, code);

-- 2.8 Delivery Zones (24 gouvernorats tunisiens)
create table if not exists public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  governorate text not null,
  fee numeric(10, 2) not null default 7.00 check (fee >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(store_id, governorate)
);

create index if not exists idx_delivery_zones_store_id on public.delivery_zones(store_id);

-- 2.9 Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  order_number integer not null,
  customer_name text not null,
  customer_phone text not null,
  governorate text not null,
  address text not null,
  note text default '',
  status text not null default 'new' check (status in ('new', 'confirmed', 'shipped', 'delivered', 'returned', 'cancelled')),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  delivery_fee numeric(10, 2) not null default 0.00 check (delivery_fee >= 0),
  discount_amount numeric(10, 2) not null default 0.00 check (discount_amount >= 0),
  total numeric(10, 2) not null check (total >= 0),
  promo_code text,
  notification_channel text not null default 'whatsapp' check (notification_channel in ('whatsapp', 'messenger')),
  customer_messenger text,
  auto_message_text text,
  auto_message_sent_at timestamptz,
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(store_id, order_number)
);

create index if not exists idx_orders_store_id on public.orders(store_id);
create index if not exists idx_orders_store_status on public.orders(store_id, status);
create index if not exists idx_orders_store_created on public.orders(store_id, created_at desc);
create index if not exists idx_orders_customer_phone on public.orders(customer_phone);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 2.10 Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_image text,
  variant_label text,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(10, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_order_items_store_id on public.order_items(store_id);

-- 2.11 Upgrade Requests (Demandes de passage au plan Pro)
create table if not exists public.upgrade_requests (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  payment_method text not null check (payment_method in ('virement', 'd17', 'cash')),
  reference_note text default '',
  phone text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text default '',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists idx_upgrade_requests_store_id on public.upgrade_requests(store_id);
create index if not exists idx_upgrade_requests_status on public.upgrade_requests(status);

-- ============================================================================
-- 3. FONCTIONS RPC ATOMIQUES (appelées uniquement côté serveur)
-- ============================================================================

-- Incrémente atomiquement le compteur de commandes d'une boutique (#1001, #1002...)
create or replace function public.next_store_order_number(p_store_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next integer;
begin
  update public.stores
  set order_counter = order_counter + 1
  where id = p_store_id
  returning order_counter into v_next;

  return v_next;
end;
$$;

-- Incrémente le compteur d'utilisation d'un code promo de façon sûre
create or replace function public.increment_promo_usage(p_promo_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.promo_codes
  set uses_count = uses_count + 1
  where id = p_promo_id;
end;
$$;

-- Restreindre l'exécution des fonctions RPC critiques uniquement au service_role (backend)
revoke execute on function public.next_store_order_number(uuid) from public, anon, authenticated;
grant execute on function public.next_store_order_number(uuid) to service_role;

revoke execute on function public.increment_promo_usage(uuid) from public, anon, authenticated;
grant execute on function public.increment_promo_usage(uuid) to service_role;

-- Protection contre l'escalade de privilèges directe via l'API PostgREST client
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Modification non autorisée du rôle utilisateur';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_profile_role_escalation on public.profiles;
create trigger trg_prevent_profile_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_role_escalation();

create or replace function public.prevent_store_plan_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (
    new.plan is distinct from old.plan
    or new.plan_expires_at is distinct from old.plan_expires_at
    or new.order_counter is distinct from old.order_counter
  ) and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Modification réservée à l''administration (service_role)';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_store_plan_escalation on public.stores;
create trigger trg_prevent_store_plan_escalation
  before update on public.stores
  for each row execute function public.prevent_store_plan_escalation();

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.promo_codes enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.upgrade_requests enable row level security;

-- PROFILES
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- STORES
create policy "Public can read active stores"
  on public.stores for select
  using (is_active = true or owner_id = auth.uid());

create policy "Authenticated users can create own store"
  on public.stores for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update own store"
  on public.stores for update
  using (auth.uid() = owner_id);

-- CATEGORIES
create policy "Public can read categories of active stores"
  on public.categories for select
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and (s.is_active = true or s.owner_id = auth.uid())
    )
  );

create policy "Owners can manage own categories"
  on public.categories for all
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

-- PRODUCTS
create policy "Public can read active products of active stores"
  on public.products for select
  using (
    (
      is_active = true
      and exists (select 1 from public.stores s where s.id = store_id and s.is_active = true)
    )
    or public.is_store_owner(store_id)
  );

create policy "Owners can manage own products"
  on public.products for all
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

-- PRODUCT IMAGES
create policy "Public can read product images of active stores"
  on public.product_images for select
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and (s.is_active = true or s.owner_id = auth.uid())
    )
  );

create policy "Owners can manage own product images"
  on public.product_images for all
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

-- PRODUCT VARIANTS
create policy "Public can read product variants of active stores"
  on public.product_variants for select
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and (s.is_active = true or s.owner_id = auth.uid())
    )
  );

create policy "Owners can manage own product variants"
  on public.product_variants for all
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

-- PROMO CODES (jamais exposés en lecture publique directe — validation via API serveur)
create policy "Owners can manage own promo codes"
  on public.promo_codes for all
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

-- DELIVERY ZONES
create policy "Public can read active delivery zones"
  on public.delivery_zones for select
  using (
    (
      is_active = true
      and exists (select 1 from public.stores s where s.id = store_id and s.is_active = true)
    )
    or public.is_store_owner(store_id)
  );

create policy "Owners can manage own delivery zones"
  on public.delivery_zones for all
  using (public.is_store_owner(store_id))
  with check (public.is_store_owner(store_id));

-- ORDERS (création uniquement via API serveur sécurisée avec service_role ; lecture/MAJ uniquement par le vendeur)
create policy "Owners can view own store orders"
  on public.orders for select
  using (public.is_store_owner(store_id));

create policy "Owners can update own store orders"
  on public.orders for update
  using (public.is_store_owner(store_id));

-- ORDER ITEMS
create policy "Owners can view own store order items"
  on public.order_items for select
  using (public.is_store_owner(store_id));

-- UPGRADE REQUESTS
create policy "Owners can view own upgrade requests"
  on public.upgrade_requests for select
  using (auth.uid() = user_id);

create policy "Owners can create own upgrade requests"
  on public.upgrade_requests for insert
  with check (auth.uid() = user_id and public.is_store_owner(store_id));

-- ============================================================================
-- 5. SUPABASE STORAGE BUCKETS & POLITIQUES
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('store-assets', 'store-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

-- Lecture publique des images
create policy "Public read store assets"
  on storage.objects for select
  using (bucket_id in ('store-assets', 'product-images'));

-- Upload dans un dossier nommé par l'UID du vendeur : {user_id}/...
create policy "Authenticated users upload own assets"
  on storage.objects for insert
  with check (
    bucket_id in ('store-assets', 'product-images')
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated users update own assets"
  on storage.objects for update
  using (
    bucket_id in ('store-assets', 'product-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated users delete own assets"
  on storage.objects for delete
  using (
    bucket_id in ('store-assets', 'product-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
