-- Commons team review: approve/reject students, organizations, events, and advance questions.
create or replace function public.admin_review(p_kind text, p_id text, p_decision text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Commons team only'; end if;
  if p_kind = 'student' then
    if p_decision not in ('verified','rejected','pending') then raise exception 'Bad decision'; end if;
    update public.profiles set verification = p_decision where id = p_id::uuid;
  elsif p_kind = 'org' then
    if p_decision not in ('verified','rejected','pending') then raise exception 'Bad decision'; end if;
    update public.orgs set status = p_decision where id = p_id;
  elsif p_kind = 'event' then
    if p_decision not in ('published','rejected','pending') then raise exception 'Bad decision'; end if;
    update public.events set status = p_decision where id = p_id;
  elsif p_kind = 'question' then
    if p_decision not in ('approved','rejected','pending') then raise exception 'Bad decision'; end if;
    update public.event_questions set status = p_decision where id = p_id::bigint;
  else
    raise exception 'Unknown kind';
  end if;
  if not found then raise exception 'Not found'; end if;
end $$;
revoke execute on function public.admin_review(text, text, text) from anon, public;
grant execute on function public.admin_review(text, text, text) to authenticated;

-- Admins may read every profile (for the review queue); keep the list small.
create or replace function public.admin_queue()
returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Commons team only'; end if;
  return json_build_object(
    'students', (select coalesce(json_agg(json_build_object('id', p.id, 'email', u.email, 'name', p.full_name, 'school', p.school,
                   'method', p.verify_method, 'created_at', p.created_at) order by p.created_at), '[]')
                 from public.profiles p join auth.users u on u.id = p.id
                 where p.role = 'student' and p.verification = 'pending' and not p.is_admin),
    'orgs', (select coalesce(json_agg(json_build_object('id', o.id, 'name', o.name, 'domain', o.domain, 'website', o.website,
               'kind', o.kind, 'email', u.email, 'created_at', o.created_at) order by o.created_at), '[]')
             from public.orgs o left join auth.users u on u.id = o.created_by where o.status = 'pending'),
    'events', (select coalesce(json_agg(json_build_object('id', e.id, 'title', e.title, 'org', o.name, 'starts_at', e.starts_at,
                 'next_step_url', e.next_step_url, 'sponsored', e.sponsored, 'sponsor', e.sponsor) order by e.created_at), '[]')
               from public.events e join public.orgs o on o.id = e.org_id where e.status = 'pending'),
    'questions', (select coalesce(json_agg(json_build_object('id', q.id, 'body', q.body, 'event', e.title) order by q.created_at), '[]')
                  from public.event_questions q join public.events e on e.id = q.event_id where q.status = 'pending')
  );
end $$;
revoke execute on function public.admin_queue() from anon, public;
grant execute on function public.admin_queue() to authenticated;
