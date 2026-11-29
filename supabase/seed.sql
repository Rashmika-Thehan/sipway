-- DEVELOPMENT SAMPLE DATA ONLY. Delete before launch.
-- Run this by hand in the Supabase SQL Editor. It is not a migration.

with c as (
  insert into public.courses (slug, title, summary, description, price_cents, status)
  values (
    'sample-course-one',
    '[Sample] Course one',
    'Sample course used while building Sipway.',
    'Sample course for development only. Delete before launch.',
    449000, 'published'
  )
  returning id
), s as (
  insert into public.sections (course_id, title, position)
  select id, 'Getting started', 1 from c
  returning id, course_id
)
insert into public.lessons (section_id, course_id, title, type, position, duration_seconds, is_free_preview, is_published)
select id, course_id, 'Welcome video', 'video'::public.lesson_type, 1, 300, true, true from s
union all
select id, course_id, 'Course handout', 'document'::public.lesson_type, 2, null, false, true from s;

insert into public.courses (slug, title, summary, price_cents, status)
values ('sample-draft-course', '[Sample] Draft course', 'A draft that visitors must not see.', 799000, 'draft');
