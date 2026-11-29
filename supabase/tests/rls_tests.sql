-- Sipway access rule tests. Run in the Supabase SQL Editor AFTER the seed.
--
-- 1. Create two users in Authentication > Users (tick "Auto Confirm User").
-- 2. Copy their IDs. Find and replace in THIS file:
--       STUDENT_UUID  -> the first user's id
--       ADMIN_UUID    -> the second user's id
-- 3. Run the whole file. No red error = every rule held.
--    A red error names the check that failed. Everything is rolled back at the end.

begin;

-- test data, created as the database owner
update public.profiles set role = 'admin' where id = '6753a5a1-1b0f-4f4f-8f3c-691e9ebe64f0';

insert into public.orders (user_id, course_id, amount_cents, status)
select 'e18936fd-4e57-401e-92b8-e69d87fed5dd', id, price_cents, 'paid' from public.courses where status = 'published' limit 1;
insert into public.orders (user_id, course_id, amount_cents, status)
select '6753a5a1-1b0f-4f4f-8f3c-691e9ebe64f0', id, price_cents, 'paid' from public.courses where status = 'published' limit 1;

-- ================= visitor (not signed in) =================
set local role anon;
do $$
declare n int;
begin
  select count(*) into n from public.courses where status <> 'published';
  assert n = 0, 'visitor can see non published courses';

  select count(*) into n from public.courses where status = 'published';
  assert n >= 1, 'visitor cannot see published courses (did you run the seed?)';

  select count(*) into n from public.lessons where is_published = false;
  assert n = 0, 'visitor can see unpublished lessons';

  begin
    perform 1 from public.orders;
    raise exception 'visitor could read orders';
  exception when insufficient_privilege then null;
  end;

  begin
    perform 1 from public.profiles;
    raise exception 'visitor could read profiles';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- ================= student =================
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"e18936fd-4e57-401e-92b8-e69d87fed5dd","role":"authenticated"}', true);
do $$
declare n int;
begin
  select count(*) into n from public.profiles;
  assert n = 1, 'student should see only their own profile, saw ' || n;

  select count(*) into n from public.orders;
  assert n = 1, 'student should see only their own order, saw ' || n;

  select count(*) into n from public.courses where status = 'draft';
  assert n = 0, 'student can see draft courses';

  update public.profiles set full_name = 'Test Student' where id = 'e18936fd-4e57-401e-92b8-e69d87fed5dd';
  get diagnostics n = row_count;
  assert n = 1, 'student cannot edit their own name';

  begin
    update public.profiles set role = 'admin' where id = 'e18936fd-4e57-401e-92b8-e69d87fed5dd';
    raise exception 'student could make themselves admin';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.enrollments (user_id, course_id)
    select 'e18936fd-4e57-401e-92b8-e69d87fed5dd', id from public.courses limit 1;
    raise exception 'student could grant themselves a course';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.orders (user_id, course_id, amount_cents, status)
    select 'e18936fd-4e57-401e-92b8-e69d87fed5dd', id, 0, 'paid' from public.courses limit 1;
    raise exception 'student could create a paid order';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.courses (slug, title, price_cents) values ('hack', 'Hack', 0);
    raise exception 'student could create a course';
  exception when insufficient_privilege then null;
  end;

  -- own progress works, someone else's does not
  insert into public.lesson_progress (user_id, lesson_id)
  select 'e18936fd-4e57-401e-92b8-e69d87fed5dd', id from public.lessons limit 1;

  begin
    insert into public.lesson_progress (user_id, lesson_id)
    select '6753a5a1-1b0f-4f4f-8f3c-691e9ebe64f0', id from public.lessons limit 1;
    raise exception 'student wrote progress for another user';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- ================= admin =================
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"6753a5a1-1b0f-4f4f-8f3c-691e9ebe64f0","role":"authenticated"}', true);
do $$
declare n int;
begin
  select count(*) into n from public.orders;
  assert n >= 2, 'admin should see all orders, saw ' || n;

  select count(*) into n from public.courses where status = 'draft';
  assert n >= 1, 'admin cannot see draft courses';

  insert into public.courses (slug, title, price_cents) values ('admin-test-course', 'Admin test', 100000);

  begin
    insert into public.enrollments (user_id, course_id)
    select 'e18936fd-4e57-401e-92b8-e69d87fed5dd', id from public.courses limit 1;
    raise exception 'admin wrote an enrollment from the browser (should go through the server)';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

rollback;
