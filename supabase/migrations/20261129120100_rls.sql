-- Sipway schema, part 2: access rules (Row Level Security) and permissions.
-- Rule of thumb: the browser can only do what is allowed here.
-- Money and access (orders, enrollments, payment_events, audit_log) are written
-- ONLY by our server using the service role key, after it checks who is asking.

-- ---------- helper functions (run with owner rights so they can read tables safely) ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function public.owns_course(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.enrollments e
    where e.user_id = (select auth.uid())
      and e.course_id = p_course_id
      and e.revoked_at is null
  );
$$;

-- A course is visible if it is published, or you are an admin, or you own it
-- (owners keep seeing it even after it is archived).
create or replace function public.can_view_course(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin()
      or public.owns_course(p_course_id)
      or exists (
        select 1 from public.courses c
        where c.id = p_course_id and c.status = 'published'
      );
$$;

-- ---------- turn RLS on everywhere ----------
alter table public.profiles        enable row level security;
alter table public.courses         enable row level security;
alter table public.sections        enable row level security;
alter table public.lessons         enable row level security;
alter table public.orders          enable row level security;
alter table public.enrollments     enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.payment_events  enable row level security;
alter table public.site_settings   enable row level security;
alter table public.pages           enable row level security;
alter table public.audit_log       enable row level security;

-- ---------- profiles ----------
create policy profiles_select_own   on public.profiles for select
  using (id = (select auth.uid()));
create policy profiles_select_admin on public.profiles for select
  using (public.is_admin());
create policy profiles_update_own   on public.profiles for update
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ---------- courses, sections, lessons ----------
create policy courses_select on public.courses for select
  using (status = 'published' or public.is_admin() or public.owns_course(id));
create policy courses_admin_write on public.courses for all
  using (public.is_admin()) with check (public.is_admin());

create policy sections_select on public.sections for select
  using (public.can_view_course(course_id));
create policy sections_admin_write on public.sections for all
  using (public.is_admin()) with check (public.is_admin());

create policy lessons_select on public.lessons for select
  using (public.is_admin() or (is_published and public.can_view_course(course_id)));
create policy lessons_admin_write on public.lessons for all
  using (public.is_admin()) with check (public.is_admin());

-- ---------- orders, enrollments (read only from the browser) ----------
create policy orders_select_own   on public.orders for select
  using (user_id = (select auth.uid()));
create policy orders_select_admin on public.orders for select
  using (public.is_admin());

create policy enrollments_select_own   on public.enrollments for select
  using (user_id = (select auth.uid()));
create policy enrollments_select_admin on public.enrollments for select
  using (public.is_admin());

-- ---------- progress (students manage their own) ----------
create policy progress_own on public.lesson_progress for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy progress_select_admin on public.lesson_progress for select
  using (public.is_admin());

-- ---------- settings, pages, logs ----------
create policy settings_select on public.site_settings for select
  using (is_public or public.is_admin());
create policy settings_admin_write on public.site_settings for all
  using (public.is_admin()) with check (public.is_admin());

create policy pages_select on public.pages for select using (true);
create policy pages_admin_write on public.pages for all
  using (public.is_admin()) with check (public.is_admin());

create policy payment_events_select_admin on public.payment_events for select
  using (public.is_admin());
create policy audit_log_select_admin on public.audit_log for select
  using (public.is_admin());

-- ---------- table permissions (RLS then narrows these further) ----------
revoke all on all tables in schema public from anon, authenticated;

grant select on public.courses, public.sections, public.lessons,
                public.pages, public.site_settings to anon;

grant select on public.profiles, public.courses, public.sections, public.lessons,
                public.orders, public.enrollments, public.lesson_progress,
                public.site_settings, public.pages,
                public.payment_events, public.audit_log to authenticated;

-- these three only succeed for admins because of the policies above
grant insert, update, delete on public.courses, public.sections, public.lessons,
                                public.pages, public.site_settings to authenticated;

grant insert, update, delete on public.lesson_progress to authenticated;

-- students may change only these profile columns. 'role' and 'email' are locked.
grant update (full_name, phone, avatar_url) on public.profiles to authenticated;

-- our server (service role) can do everything
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- the new-user trigger must never be callable from the browser as an API function
revoke execute on function public.handle_new_user() from public, anon, authenticated;
