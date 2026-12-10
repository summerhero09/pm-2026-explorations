alter table public.events
  add column decisions text[] not null default '{}',
  add column identities text[] not null default '{}',
  add column interests text[] not null default '{}';
alter table public.events
  add constraint events_decisions_valid check (decisions <@ array['list','aid','edrd','essays']::text[]),
  add constraint events_identities_valid check (identities <@ array['firstgen','fgli','lgbtq','affinity']::text[]),
  add constraint events_interests_valid check (interests <@ array['stem','engineering','humanities','arts']::text[]);
comment on column public.events.decisions is 'Roadmap decision tags: list, aid (cost and aid), edrd (ED vs RD), essays';
comment on column public.events.identities is 'Roadmap audience tags: firstgen, fgli, lgbtq, affinity (cultural/affinity). Empty = all students';
comment on column public.events.interests is 'Roadmap interest tags: stem, engineering, humanities, arts. Empty = any interest';

update public.events e set decisions = v.d, identities = v.i, interests = v.n
from (values
  ('e1','{aid}'::text[],'{fgli}'::text[],'{}'::text[]),
  ('e2','{aid,essays}','{fgli}','{}'),
  ('e3','{list}','{firstgen}','{}'),
  ('e4','{list}','{}','{}'),
  ('e5','{essays}','{fgli}','{}'),
  ('e6','{list}','{fgli}','{}'),
  ('e7','{essays}','{}','{}'),
  ('e8','{aid}','{fgli}','{}'),
  ('e9','{list}','{}','{}'),
  ('e10','{essays,edrd}','{firstgen}','{}'),
  ('p1','{aid}','{firstgen}','{}'),
  ('p2','{aid,essays}','{fgli}','{}'),
  ('p3','{list}','{}','{}'),
  ('p4','{list}','{firstgen}','{}'),
  ('p5','{aid}','{fgli}','{}')
) as v(id,d,i,n) where e.id = v.id and e.demo;

insert into public.events (id, org_id, title, event_type, topic, about, starts_at, mins, recorded, source, audience, speakers, status, demo, going, decisions, identities, interests, next_step_title, next_step_about, next_step_url, next_step_label)
select v.id, v.org, v.title, v.typ, v.topic, v.about, v.at::timestamptz, 60, v.rec, 'hosted', v.aud, s.speakers, 'published', true, v.going, v.d, v.i, v.n, v.nst, v.nsa, v.nsu, v.nsl
from (values
  ('n1','hillcrest','Early decision vs. regular decision: should you commit?','Panel','apps','Admissions and aid staff explain binding early decision, early action, and regular decision, and how to compare aid offers if you need to.','2027-01-21 23:00:00+00',true,'{senior}'::text[],210,'{edrd,aid}'::text[],'{fgli}'::text[],'{}'::text[],'Estimate your cost first','Run a net price calculator before you apply early.','https://collegecost.ed.gov/net-price','Open net price calculators','e1'),
  ('n2','hillcrest','Engineering and CS majors: what admissions looks for','Info session','choosing','Faculty and current engineering students explain prerequisite courses, how to write about projects, and choosing between engineering and CS programs.','2027-02-04 23:00:00+00',true,'{junior,senior}',165,'{list,essays}','{}','{stem,engineering}','Explore majors with BigFuture','College Board guide to majors and the colleges that offer them.','https://bigfuture.collegeboard.org/','Open BigFuture','e9'),
  ('n3','commons','Arts and humanities applicants: portfolios and writing samples','Workshop','apps','Mentors who applied as art, music, and English majors show how they built portfolios and chose writing samples, and when a supplement is optional.','2027-02-11 23:00:00+00',true,'{junior,senior}',120,'{essays}','{}','{arts,humanities}','Set up your Common App account','One application for 1,000+ colleges, with fee waivers if you qualify.','https://www.commonapp.org/','Open the Common App','e7'),
  ('n4','ashford','Finding your people: LGBTQ+ and cultural centers on campus','AMA','stories','Ashford students talk about how they found community through cultural centers, LGBTQ+ resource centers, and affinity groups, and what to ask on a visit.','2027-02-18 23:00:00+00',false,'{junior,senior}',88,'{list}','{lgbtq,affinity,firstgen}','{}','Plan a visit with BigFuture','College Board guide to visits, virtual tours and fly-in programs.','https://bigfuture.collegeboard.org/','Open BigFuture','e3')
) as v(id,org,title,typ,topic,about,at,rec,aud,going,d,i,n,nst,nsa,nsu,nsl,src)
join public.events s on s.id = v.src;
