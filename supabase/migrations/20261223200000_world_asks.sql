-- The world researcher asks its models about a country and a topic once every 60 days, or when a sentence it held has left
-- its page; in between it only reads its pages again, which costs nothing (supabase/functions/research).
--   world_jobs.asked_at   the last time models were asked and answered
--   world_next(...)       also says whether this look may ask them; a look that may not opens its run at no cost
-- The looks taken before asked_at existed had no second reading (docs/LESSONS.md, 2026-12-23 "Odelia in Chrome answered
-- nothing"), so every one is due again. Safe to run twice.
--   two topics more       food (what a restaurant, a cafe or a food shop needs) and hire (what an employer registers and pays)
alter table public.world_jobs add column if not exists asked_at timestamptz;

alter table public.world_facts drop constraint if exists world_facts_topic_check;
alter table public.world_facts add constraint world_facts_topic_check check (topic in ('company', 'license', 'food', 'tax', 'hire', 'foreign', 'visit', 'work'));
alter table public.world_jobs drop constraint if exists world_jobs_topic_check;
alter table public.world_jobs add constraint world_jobs_topic_check check (topic in ('company', 'license', 'food', 'tax', 'hire', 'foreign', 'visit', 'work'));
insert into public.world_jobs (cc, topic, priority, next_at)
select j.cc, t.topic, j.priority + t.p, now() from public.world_jobs j cross join (values ('food', 1), ('hire', 6)) as t(topic, p) where j.topic = 'company'
on conflict (cc, topic) do nothing;

-- Somalia's licence for food and hospitality is about food
update public.world_facts f set topic = 'food' where f.cc = 'SO' and f.topic = 'license' and f.quote like 'Adeega Cuntada%'
   and not exists (select 1 from public.world_facts g where g.cc = f.cc and g.topic = 'food' and g.url = f.url and g.quote = f.quote);

drop function if exists public.world_next(numeric, text, text);
create function public.world_next(p_cap numeric, p_cc text default null, p_topic text default null)
returns table (cc text, topic text, run bigint, ask boolean) language plpgsql security definer set search_path = '' as $$
declare v_spent numeric; v_cc text; v_topic text; v_run bigint; v_asked timestamptz; v_ask boolean;
begin
  select coalesce(sum(r.usd), 0) into v_spent from public.world_runs r where r.at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc';
  if v_spent >= least(p_cap, 20) then return; end if;
  update public.world_jobs j set next_at = now() + interval '1 day', last_at = now(), outcome = 'started', runs = j.runs + 1
   where (j.cc, j.topic) = (
     select k.cc, k.topic from public.world_jobs k
      where case when p_cc is null then k.next_at <= now() else k.cc = p_cc and k.topic = coalesce(p_topic, k.topic) end
      order by (k.last_at is not null), k.priority, k.next_at, k.cc, k.topic limit 1 for update skip locked)
  returning j.cc, j.topic, j.asked_at into v_cc, v_topic, v_asked;
  if v_cc is null then return; end if;
  v_ask := p_cc is not null or v_asked is null or v_asked < now() - interval '60 days';
  insert into public.world_runs (cc, topic, outcome, usd) values (v_cc, v_topic, 'started', case when v_ask then 0.035 else 0 end) returning id into v_run;
  return query select v_cc, v_topic, v_run, v_ask;
end $$;
revoke execute on function public.world_next(numeric, text, text) from public, anon, authenticated;
grant execute on function public.world_next(numeric, text, text) to service_role;

update public.world_jobs set next_at = now(), last_at = null, outcome = null where asked_at is null;
