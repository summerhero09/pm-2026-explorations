drop policy orgs_read on public.orgs;
create policy orgs_read_public on public.orgs for select to anon using (status = 'verified');
create policy orgs_read on public.orgs for select to authenticated
  using (status = 'verified' or created_by = (select auth.uid()) or (select public.is_admin()));

drop policy events_read on public.events;
create policy events_read_public on public.events for select to anon using (status = 'published');
create policy events_read on public.events for select to authenticated
  using (status = 'published' or org_id = (select public.my_org()) or (select public.is_admin()));

revoke execute on function public.is_admin() from anon, public;
revoke execute on function public.my_org() from anon, public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.my_org() to authenticated;
