-- Commons team accounts get their own role instead of borrowing "student".
alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role = any (array['student'::text, 'host'::text, 'team'::text]));
comment on column public.profiles.role is 'student | host | team. team = Commons staff account (always paired with is_admin); signup can only create student or host.';
update public.profiles set role = 'team', verification = 'verified'
where id = (select id from auth.users where email = 'team@commons-team.org');
