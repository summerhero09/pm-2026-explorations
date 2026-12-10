-- States an event is most relevant to (full state names). Empty = open to students anywhere.
alter table public.events add column regions text[] not null default '{}';
alter table public.events add constraint events_regions_max check (cardinality(regions) <= 51);
comment on column public.events.regions is 'Full U.S. state names the event is most relevant to; empty means relevant everywhere';
create index events_regions_idx on public.events using gin (regions);
-- The Connecticut College Access Coalition sample event is Connecticut-specific.
update public.events set regions = '{Connecticut}' where id = 'e8' and demo;
