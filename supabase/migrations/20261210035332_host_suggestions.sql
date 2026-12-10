create table public.host_suggestions (
  id uuid primary key default gen_random_uuid(),
  suggested_by uuid not null references auth.users(id) on delete cascade,
  org_name text not null check (char_length(trim(org_name)) between 2 and 120),
  contact_name text check (char_length(contact_name) <= 120),
  contact_email text not null check (char_length(contact_email) <= 254 and contact_email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  website text check (char_length(website) <= 300),
  note text check (char_length(note) <= 500),
  status text not null default 'queued' check (status in ('queued','sending','emailed','duplicate','skipped','failed')),
  emailed_at timestamptz,
  error text,
  created_at timestamptz not null default now()
);
comment on table public.host_suggestions is 'Hosts suggested by students. Each contact email is invited at most once; the student is never named in the invite.';
create index host_suggestions_email_idx on public.host_suggestions (lower(contact_email));
create index host_suggestions_by_idx on public.host_suggestions (suggested_by, created_at);

alter table public.host_suggestions enable row level security;
create policy host_suggestions_read on public.host_suggestions for select to authenticated
  using (suggested_by = (select auth.uid()) or (select public.is_admin()));
create policy host_suggestions_admin_update on public.host_suggestions for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select on public.host_suggestions to authenticated;
grant update (status, emailed_at, error) on public.host_suggestions to authenticated;

create or replace function public.suggest_host(p_org text, p_name text, p_email text, p_website text, p_note text)
returns table (id uuid, status text)
language plpgsql security definer set search_path to ''
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_status text := 'queued';
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to suggest a host'; end if;
  if coalesce((select p.role from public.profiles p where p.id = auth.uid()), '') <> 'student' then
    raise exception 'Only student accounts can suggest hosts';
  end if;
  if (select count(*) from public.host_suggestions h where h.suggested_by = auth.uid() and h.created_at > now() - interval '1 day') >= 5 then
    raise exception 'You can suggest up to 5 hosts a day. Thanks for helping!';
  end if;
  if char_length(trim(coalesce(p_org, ''))) < 2 then raise exception 'Add the organization''s name'; end if;
  if v_email !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then raise exception 'Add a valid email for the contact'; end if;
  if v_email = lower(coalesce(auth.jwt()->>'email', '')) then raise exception 'Suggest someone else''s contact email, not your own'; end if;
  if exists (select 1 from public.host_suggestions h where lower(h.contact_email) = v_email and h.status in ('queued','sending','emailed')) then
    v_status := 'duplicate';
  end if;
  insert into public.host_suggestions (suggested_by, org_name, contact_name, contact_email, website, note, status)
  values (auth.uid(), trim(p_org), nullif(trim(coalesce(p_name, '')), ''), v_email,
          nullif(trim(coalesce(p_website, '')), ''), nullif(trim(coalesce(p_note, '')), ''), v_status)
  returning host_suggestions.id into v_id;
  return query select v_id, v_status;
end $$;
revoke execute on function public.suggest_host(text, text, text, text, text) from public, anon;
grant execute on function public.suggest_host(text, text, text, text, text) to authenticated;
