-- Sipway schema, part 1: types, tables, indexes, triggers and starter content.
-- Access rules (RLS) are in the next migration file.

-- ---------- types ----------
create type public.user_role as enum ('student', 'admin');
create type public.course_status as enum ('draft', 'published', 'archived');
create type public.lesson_type as enum ('video', 'document');
create type public.order_status as enum ('pending', 'paid', 'failed', 'cancelled', 'refunded');

-- ---------- helper: keep updated_at fresh ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- profiles (one row per auth user) ----------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text,
  phone       text,
  avatar_url  text,
  role        public.user_role not null default 'student',
  created_at  timestamptz not null default now()
);

-- ---------- courses, sections, lessons ----------
create table public.courses (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title          text not null,
  summary        text,
  description    text,
  thumbnail_url  text,
  price_cents    integer not null check (price_cents >= 0),   -- 449000 = Rs 4,490.00
  currency       text not null default 'LKR' check (currency = 'LKR'),
  status         public.course_status not null default 'draft',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create trigger courses_set_updated_at
  before update on public.courses
  for each row execute function public.set_updated_at();

create table public.sections (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses (id) on delete cascade,
  title       text not null,
  position    integer not null default 0,
  created_at  timestamptz not null default now(),
  unique (id, course_id)
);
create index sections_course_idx on public.sections (course_id, position);

create table public.lessons (
  id                uuid primary key default gen_random_uuid(),
  section_id        uuid not null,
  course_id         uuid not null,
  title             text not null,
  type              public.lesson_type not null,
  position          integer not null default 0,
  duration_seconds  integer check (duration_seconds >= 0),
  file_key          text,                 -- object key in Cloudflare R2, never a public URL
  file_size_bytes   bigint check (file_size_bytes >= 0),
  downloadable      boolean not null default false,
  is_free_preview   boolean not null default false,
  is_published      boolean not null default false,
  created_at        timestamptz not null default now(),
  -- the lesson's course must match its section's course
  foreign key (section_id, course_id) references public.sections (id, course_id) on delete cascade,
  -- only documents can be downloadable
  check (not downloadable or type = 'document')
);
create index lessons_course_idx on public.lessons (course_id, position);

-- ---------- orders and enrollments ----------
create table public.orders (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles (id) on delete restrict,
  course_id           uuid not null references public.courses (id) on delete restrict,
  amount_cents        integer not null check (amount_cents >= 0),
  currency            text not null default 'LKR',
  status              public.order_status not null default 'pending',
  payhere_payment_id  text,
  created_at          timestamptz not null default now(),
  paid_at             timestamptz
);
create index orders_user_idx on public.orders (user_id);

create table public.enrollments (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  course_id   uuid not null references public.courses (id) on delete restrict,
  order_id    uuid references public.orders (id) on delete set null,
  granted_by  uuid references public.profiles (id) on delete set null,  -- set when an admin grants by hand
  granted_at  timestamptz not null default now(),
  revoked_at  timestamptz,                                              -- null = access is active. No expiry column: access is lifetime.
  unique (user_id, course_id)
);
create index enrollments_user_idx on public.enrollments (user_id);

create table public.lesson_progress (
  user_id                uuid not null references public.profiles (id) on delete cascade,
  lesson_id              uuid not null references public.lessons (id) on delete cascade,
  completed_at           timestamptz,
  last_position_seconds  integer not null default 0 check (last_position_seconds >= 0),
  updated_at             timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create trigger lesson_progress_set_updated_at
  before update on public.lesson_progress
  for each row execute function public.set_updated_at();

-- ---------- payments log, settings, legal pages, audit ----------
create table public.payment_events (
  id               bigint generated always as identity primary key,
  order_id         uuid references public.orders (id) on delete set null,
  payhere_order_id text,
  status_code      text,
  signature_valid  boolean not null,
  payload          jsonb not null,
  created_at       timestamptz not null default now()
);

create table public.site_settings (
  key         text primary key,
  value       jsonb not null,
  is_public   boolean not null default false,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles (id) on delete set null
);
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create table public.pages (
  slug        text primary key,
  title       text not null,
  body        text not null default '',
  updated_at  timestamptz not null default now()
);
create trigger pages_set_updated_at
  before update on public.pages
  for each row execute function public.set_updated_at();

create table public.audit_log (
  id          bigint generated always as identity primary key,
  admin_id    uuid references public.profiles (id) on delete set null,
  action      text not null,
  target      text,
  details     jsonb,
  created_at  timestamptz not null default now()
);

-- ---------- create a profile automatically for every new auth user ----------
-- The role is NEVER read from sign up data. Everyone starts as 'student'.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- starter content ----------
insert into public.site_settings (key, value, is_public) values
  ('site_name',         '"Sipway"', true),
  ('signups_enabled',   'true',     true),
  ('maintenance_mode',  'false',    true),
  ('downloads_enabled', 'true',     true),
  ('payhere_mode',      '"sandbox"', false)
on conflict (key) do nothing;

-- Placeholder legal pages. Real text is written in the admin area before launch.
insert into public.pages (slug, title, body) values
  ('terms',   'Terms of service', 'Draft. To be written before launch.'),
  ('privacy', 'Privacy policy',   'Draft. To be written before launch.'),
  ('refunds', 'Refund policy',    'Draft. To be written before launch.')
on conflict (slug) do nothing;
