-- What each country's own government says about opening a business there and about its visas, a sentence at a time, and
-- the schedule of the researcher that reads it (supabase/functions/research; the founder, 2026-12-23: "make placetta
-- research deep all countries worldwide and laws and regulations everything for both visa and permit and licenses").
--   world_facts        one fact: what it is about (topic) and what it tells (kind: what the step costs, how long the
--                      office takes, both, a rule, or what comes later, like a renewal or a late fee), our plain
--                      sentence in English and Chinese, the page's own sentence, its address, the office, the day it
--                      was last seen there (read_at), and the day it was gone (gone_at). Public pages' words: nothing of
--                      a customer's is here.
--   world_says(cc)     what anyone may read: one country's facts that stand today
--   world_jobs         one country and one topic, and when it is looked at next. Every country Placetta serves, six topics.
--   world_runs         what each look found and what it cost, kept 180 days
--   world_next(...)    takes the next one due and opens its run, unless the day's budget is spent. Service role only.
--   world_asked(cc)    a customer asked about this country: it goes to the front of the line. Service role only.
--   world_due()        is anything due, under the outer limit of $5 a day? The schedule asks before it calls.
-- Safe to run twice.

create table if not exists public.world_facts (
  id bigint generated always as identity primary key,
  cc text not null check (cc ~ '^[A-Z]{2,3}$'),
  topic text not null check (topic in ('company', 'license', 'tax', 'foreign', 'visit', 'work')),
  kind text not null default 'rule' check (kind in ('fee', 'time', 'both', 'rule', 'later')),
  say_en text not null check (length(say_en) between 10 and 300),
  say_zh text not null check (length(say_zh) between 4 and 200),
  quote text not null check (length(quote) between 10 and 500),
  url text not null check (url ~ '^https://' and length(url) <= 600),
  agency_en text not null check (length(agency_en) <= 120),
  agency_zh text not null check (length(agency_zh) <= 80),
  found_at timestamptz not null default now(),
  read_at timestamptz not null default now(),
  gone_at timestamptz,
  unique (cc, topic, url, quote)
);
create index if not exists world_facts_standing on public.world_facts (cc, topic) where gone_at is null;
alter table public.world_facts enable row level security;
revoke all on public.world_facts from anon, authenticated;

-- What anyone may read, and the only way to: one country's facts that stand today. A sentence nobody has seen on its page
-- for 60 days isn't stated any more.
create or replace function public.world_says(p_cc text)
returns table (cc text, topic text, kind text, say_en text, say_zh text, quote text, url text, agency_en text, agency_zh text, read_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select f.cc, f.topic, f.kind, f.say_en, f.say_zh, f.quote, f.url, f.agency_en, f.agency_zh, f.read_at from public.world_facts f
   where f.cc = p_cc and f.gone_at is null and f.read_at > now() - interval '60 days' order by f.read_at desc, f.id limit 60;
$$;
revoke execute on function public.world_says(text) from public;
grant execute on function public.world_says(text) to anon, authenticated, service_role;

-- security_posture() as in 20261207110000_security_posture, with world_says on the list of what the public may call
create or replace function public.security_posture() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb; buckets jsonb := '[]'::jsonb;
  -- the functions anyone may call without signing in, each on purpose: the public incident log, a guide's view count, a
  -- partner code's name, a proof page and a trust page by their unguessable tokens, the website's gated numbers,
  -- whether an email's domain signs in by SSO, a text-to-start link's preview, and what a country's government says on its
  -- own public pages
  ok_fns text[] := array['incident_log_public', 'page_hit', 'partner_lookup', 'proof_page', 'public_outcomes', 'sso_for_email', 'text_start_peek', 'trust_page', 'trust_request', 'world_says'];
begin
  if to_regclass('storage.buckets') is not null then
    execute $q$select coalesce(jsonb_agg(id order by id), '[]'::jsonb) from storage.buckets where public and id <> 'official-forms'$q$ into buckets;
  end if;
  select jsonb_build_object(
    'tables_without_rls', coalesce((select jsonb_agg(c.relname order by c.relname) from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity), '[]'::jsonb),
    'definer_functions_without_search_path', coalesce((select jsonb_agg(p.proname order by p.proname) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosecdef and not coalesce(p.proconfig::text ~ 'search_path', false)), '[]'::jsonb),
    'public_definer_functions_not_listed', coalesce((select jsonb_agg(distinct p.proname) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosecdef and pg_catalog.has_function_privilege('anon', p.oid, 'execute') and p.proname <> all (ok_fns)), '[]'::jsonb),
    'public_table_grants_not_listed', coalesce((select jsonb_agg(c.relname || ':' || v.priv order by c.relname, v.priv)
        from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        cross join (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE')) v(priv)
        where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm') and pg_catalog.has_table_privilege('anon', c.oid, v.priv)
          and not (c.relname = 'plan_requests' and v.priv = 'INSERT')), '[]'::jsonb),
    'public_policies_not_listed', coalesce((select jsonb_agg(p.tablename || ': ' || p.policyname order by p.tablename, p.policyname) from pg_catalog.pg_policies p
        where p.schemaname = 'public' and (p.roles && array['anon', 'public']::name[]) and not (p.tablename = 'plan_requests' and p.cmd = 'INSERT')), '[]'::jsonb),
    'public_buckets_not_listed', buckets,
    'definer_views_people_can_read', coalesce((select jsonb_agg(c.relname order by c.relname) from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'v'
          and not coalesce((select o.option_value::boolean from pg_catalog.pg_options_to_table(c.reloptions) o where o.option_name = 'security_invoker'), false)
          and (pg_catalog.has_table_privilege('anon', c.oid, 'SELECT') or pg_catalog.has_table_privilege('authenticated', c.oid, 'SELECT'))), '[]'::jsonb)
  ) into out;
  return out;
end $$;
revoke execute on function public.security_posture() from public, anon, authenticated;
grant execute on function public.security_posture() to service_role;

create table if not exists public.world_jobs (
  cc text not null check (cc ~ '^[A-Z]{2,3}$'),
  topic text not null check (topic in ('company', 'license', 'tax', 'foreign', 'visit', 'work')),
  priority smallint not null default 50,
  next_at timestamptz not null default now(),
  last_at timestamptz,
  outcome text check (length(outcome) <= 40),
  runs integer not null default 0,
  primary key (cc, topic)
);
create index if not exists world_jobs_due on public.world_jobs (next_at);
alter table public.world_jobs enable row level security;
revoke all on public.world_jobs from anon, authenticated;

create table if not exists public.world_runs (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  cc text not null, topic text not null, outcome text not null,
  held integer not null default 0, gone integer not null default 0, unread integer not null default 0,
  read integer not null default 0, lines integer not null default 0, picked integer not null default 0, kept integer not null default 0,
  usd numeric(10, 6) not null default 0, ms integer not null default 0, searched boolean not null default false,
  note text check (length(note) <= 300)
);
create index if not exists world_runs_at on public.world_runs (at);
alter table public.world_runs enable row level security;
revoke all on public.world_runs from anon, authenticated;

-- A run is written down when it starts, at what one usually costs, and corrected when it ends: one the platform cut short
-- still counts against the day, and is tried again a day later, behind the ones nobody has looked at yet.
create or replace function public.world_next(p_cap numeric, p_cc text default null, p_topic text default null)
returns table (cc text, topic text, run bigint) language plpgsql security definer set search_path = '' as $$
declare v_spent numeric; v_cc text; v_topic text; v_run bigint;
begin
  select coalesce(sum(r.usd), 0) into v_spent from public.world_runs r where r.at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc';
  if v_spent >= least(p_cap, 20) then return; end if;
  update public.world_jobs j set next_at = now() + interval '1 day', last_at = now(), outcome = 'started', runs = j.runs + 1
   where (j.cc, j.topic) = (
     select k.cc, k.topic from public.world_jobs k
      where case when p_cc is null then k.next_at <= now() else k.cc = p_cc and k.topic = coalesce(p_topic, k.topic) end
      order by (k.last_at is not null), k.priority, k.next_at, k.cc, k.topic limit 1 for update skip locked)
  returning j.cc, j.topic into v_cc, v_topic;
  if v_cc is null then return; end if;
  insert into public.world_runs (cc, topic, outcome, usd) values (v_cc, v_topic, 'started', 0.03) returning id into v_run;
  return query select v_cc, v_topic, v_run;
end $$;
revoke execute on function public.world_next(numeric, text, text) from public, anon, authenticated;
grant execute on function public.world_next(numeric, text, text) to service_role;

create or replace function public.world_due() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.world_jobs where next_at <= now())
     and (select coalesce(sum(usd), 0) from public.world_runs where at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc') < 5;
$$;
revoke execute on function public.world_due() from public, anon, authenticated;
grant execute on function public.world_due() to service_role;

-- A customer's Odelia asked about this country: what nobody has read about it yet goes to the front of the line, and what
-- was read more than a week ago is read again.
create or replace function public.world_asked(p_cc text) returns void language sql security definer set search_path = '' as $$
  update public.world_jobs set priority = least(priority, 5), next_at = least(next_at, now())
   where cc = p_cc and (last_at is null or last_at < now() - interval '7 days');
$$;
revoke execute on function public.world_asked(text) from public, anon, authenticated;
grant execute on function public.world_asked(text) to service_role;

-- every country Placetta serves, six topics each: the ones customers go to first are looked at first
insert into public.world_jobs (cc, topic, priority, next_at)
select c.cc, t.topic, c.p + t.p, now()
  from (select unnest(string_to_array('CN HK MO TW JP KR SG MY TH VN ID PH KH LA MM IN PK BD LK NP MN KZ UZ KG AE SA QA KW BH OM TR IL EG MA NG KE ET GH TZ ZA MX BR CL PE CO AR EC PA DO CR US CA GB IE FR DE NL BE LU AT CH ES PT IT GR CY MT PL CZ SK HU RO BG HR SI RS DK SE NO FI IS EE LV LT AU NZ FJ PG', ' ')) as cc, 10 as p
        union all select unnest(string_to_array('AD AF AG AI AL AM AO AW AZ BA BB BF BI BJ BM BN BO BS BT BW BZ CD CF CG CI CM CV CW DJ DM DZ ER FM GA GD GE GM GN GQ GT GW GY HN HT IQ JM JO KI KM KN KY LB LC LI LR LS LY MC MD ME MG MH MK ML MR MU MV MW MZ NA NE NI NR PS PW PY RW SB SC SD SL SM SN SO SR SS ST SV SZ TD TG TJ TL TM TN TO TT TV UA UG UY VA VC VE VU WS XK YE ZM ZW BQ FK FO GG GI GL IM JE NC PF SX TC VG', ' ')), 40) c
 cross join (values ('company', 0), ('license', 1), ('foreign', 2), ('work', 3), ('visit', 4), ('tax', 5)) as t(topic, p)
on conflict (cc, topic) do nothing;

-- tick() as in 20261223120000_visa_sweep, with the researcher (research): anything more often than hourly goes in here, never
-- as a pg_cron job of its own (docs/LESSONS.md, 2026-10-31)
create or replace function public.tick()
returns void
language plpgsql security definer set search_path = '' as $$
declare
  m int := extract(minute from now())::int;
  key text := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  base text := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/';
  h jsonb := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key);
  jwt text;
begin
  -- every run: what used to be the one-minute sweep
  perform public.minute_sweep();
  -- paid visa orders that still need something (visa_tick, 20261223120000): one indexed read when none does
  perform public.visa_tick();

  if m % 6 = 0 and (
       exists (select 1 from public.agent_runs where status = 'running' and heartbeat_at < now() - interval '3 minutes')
    or exists (select 1 from public.agent_runs where status = 'queued' and created_at < now() - interval '2 minutes')
    or exists (select 1 from public.agent_runs p where p.status = 'waiting' and p.updated_at < now() - interval '1 minute'
                 and not exists (select 1 from public.agent_runs c where c.parent_run = p.id and c.status in ('running', 'queued')))) then
    perform net.http_post(url := base || 'agent-run', headers := h, body := '{"action":"watchdog"}'::jsonb, timeout_milliseconds := 30000);
  end if;

  if m % 9 = 0 then
    perform public.requeue_stuck_filings();
    if exists (select 1 from public.odelia_outbox where sent_at is null and dropped_at is null)
       or exists (select 1 from public.text_starts where remind_at <= now() and reminded_at is null and claimed_at is null and expires_at > now()) then
      perform net.http_post(url := base || 'odelia-sms', headers := h, body := '{"action":"flush"}'::jsonb, timeout_milliseconds := 60000);
    end if;
    -- government documents in connected inboxes (integrations inbox_sweep): each sweep that is on and due
    if exists (select 1 from public.inbox_sweeps where off_at is null
                 and (last_run_at is null or backfill_done_at is null or last_run_at < now() - interval '30 minutes')) then
      jwt := (select decrypted_secret from vault.decrypted_secrets where name = 'gateway_anon_jwt' limit 1);
      perform net.http_post(url := base || 'integrations', headers := h || jsonb_build_object('Authorization', 'Bearer ' || coalesce(jwt, '')),
        body := '{"action":"inbox_sweep"}'::jsonb, timeout_milliseconds := 60000);
    end if;
    if exists (select 1 from public.mail_threads where closed_at is null) then
      jwt := (select decrypted_secret from vault.decrypted_secrets where name = 'gateway_anon_jwt' limit 1);
      perform net.http_post(url := base || 'integrations', headers := h || jsonb_build_object('Authorization', 'Bearer ' || coalesce(jwt, '')),
        body := '{"action":"mail_watch"}'::jsonb, timeout_milliseconds := 60000);
    end if;
  end if;

  if m % 15 = 0 then
    if exists (select 1 from public.learning_queue where done_at is null) then
      perform net.http_post(url := base || 'agent-run', headers := h, body := '{"action":"learn"}'::jsonb, timeout_milliseconds := 30000);
    end if;
    perform public.ai_throttle_sweep(null);
  end if;

  -- Sentinel (src/sentinel.ts, monitor action sentinel): every business's applications, filled forms, filings and
  -- permits checked again, on the hour and the half hour
  if m % 30 = 0 then
    perform net.http_post(url := base || 'monitor', headers := h, body := '{"action":"sentinel"}'::jsonb, timeout_milliseconds := 120000);
  end if;

  -- the world's rules (research): one country and one topic at a time, six times an hour, at minutes nothing above uses
  if m in (3, 12, 21, 33, 42, 51) and public.world_due() then
    perform net.http_post(url := base || 'research', headers := h, body := '{}'::jsonb, timeout_milliseconds := 20000);
  end if;
end $$;
revoke execute on function public.tick() from public, anon, authenticated;

-- the first 113, read by hand on 2026-12-23 for 71 countries, each sentence found on its page by code (src/world/facts.json)
insert into public.world_facts (cc, topic, kind, say_en, say_zh, quote, url, agency_en, agency_zh, read_at) values
  ('AG', 'work', 'fee', 'Endorsing a work permit for up to 1 year costs a CARICOM national EC$75.', '加共体国民办理工作许可签注（最长 1 年）收费 75 东加勒比元。', 'Work Permit Endorsement of time – (CARICOM) – Up to 1 year | 75.00', 'https://immigration.gov.ag/fees/extention-fees/', 'Department of Immigration, Antigua and Barbuda', '安提瓜和巴布达移民局', '2026-12-23T12:00:00Z'),
  ('AG', 'work', 'fee', 'Endorsing a work permit for up to 1 year costs a non-CARICOM national EC$150.', '非加共体国民办理工作许可签注（最长 1 年）收费 150 东加勒比元。', 'Work Permit Endorsement of time – (Non-CARICOM) – Up to 1 year | 150.00', 'https://immigration.gov.ag/fees/extention-fees/', 'Department of Immigration, Antigua and Barbuda', '安提瓜和巴布达移民局', '2026-12-23T12:00:00Z'),
  ('AM', 'visit', 'fee', 'A visitor visa for up to 120 days costs AMD 15,000.', '停留不超过 120 天的访客签证收费 15,000 德拉姆。', 'Visitor visa (up to 120 days of stay) / Non-refundable fee | ֏15,000', 'https://www.mfa.am/en/fees/', 'Ministry of Foreign Affairs of Armenia', '亚美尼亚外交部', '2026-12-23T12:00:00Z'),
  ('AM', 'visit', 'fee', 'A visitor visa for up to 21 days costs AMD 3,000.', '停留不超过 21 天的访客签证收费 3,000 德拉姆。', 'Visitor visa (up to 21 days of stay) / Non-refundable fee | ֏3,000', 'https://www.mfa.am/en/fees/', 'Ministry of Foreign Affairs of Armenia', '亚美尼亚外交部', '2026-12-23T12:00:00Z'),
  ('AO', 'license', 'rule', 'A commercial licence (alvará comercial) needs the company''s commercial certificate and the manager''s ID; its fee depends on the floor area and the activity.', '商业许可证（alvará comercial）需公司商业登记证明和经理身份证件；费用按场所面积和业务而定。', 'Os documentos necessários para a emissão do Alvará Comercial (Comércio e Prestação de Serviços) são', 'https://gue.gov.ao/sigue2/licenciamento-geral', 'GUE, Angola''s one-stop business desk', '安哥拉企业一站式窗口（GUE）', '2026-12-23T12:00:00Z'),
  ('AW', 'foreign', 'rule', 'A foreign national needs a director''s license before managing a company in Aruba.', '外国公民在阿鲁巴担任公司董事经理前，须取得董事许可。', 'If you are a foreign national or a non-resident of Aruba and intend to serve as a managing director of a company established in Aruba, you must obtain a Director’s License before assuming your position.', 'https://www.arubachamber.com/permits', 'Aruba Chamber of Commerce and Industry', '阿鲁巴工商会', '2026-12-23T12:00:00Z'),
  ('BA', 'work', 'fee', 'Temporary residence for a company founder carries an administrative fee of 150 BAM.', '公司创办人的临时居留行政费为 150 可兑换马克。', '150 BAM of administrative fee for approval-extension of temporary residence', 'https://sps.gov.ba/dokumenti/233/en-privremeni-boravak/2366/5-employment-without-a-work-permit-company-founders', 'Service for Foreigners'' Affairs, Bosnia and Herzegovina', '波黑外国人事务局', '2026-12-23T12:00:00Z'),
  ('BB', 'visit', 'fee', 'A single-entry visa costs US$107.', '单次入境签证费用为 107 美元。', 'Single Entry ------- US$107.00', 'https://immigration.gov.bb/pages/Visa_Requirements.aspx', 'Barbados Immigration Department', '巴巴多斯移民局', '2026-12-23T12:00:00Z'),
  ('BB', 'visit', 'time', 'Visa applications take three weeks to process.', '签证申请的处理时间为三周。', 'PROCESSING PERIOD IS THREE (3) WEEKS.', 'https://immigration.gov.bb/pages/Visa_Requirements.aspx', 'Barbados Immigration Department', '巴巴多斯移民局', '2026-12-23T12:00:00Z'),
  ('BI', 'tax', 'rule', 'Anyone starting a commercial activity registers with the tax office within 15 calendar days.', '开始经营活动者须在 15 个日历日内向税务机关办理登记。', 'doit se faire immatriculer auprès de l’administration fiscale dans les 15 jours calendaires à compter du début de l’activité ou de la création de l’entreprise.', 'https://www.obr.bi/images/PDF/DECE__MANUEL_DES_PROCEDURES_IMMATRICULATION_DES_CONTRIBUBALES_2208017.pdf', 'Office Burundais des Recettes, Burundi''s revenue office', '布隆迪税务局（OBR）', '2026-12-23T12:00:00Z'),
  ('BJ', 'company', 'both', 'Registering an SARL costs 22,000 CFA francs and takes 3 working hours.', '登记有限责任公司（SARL）收费 22,000 西非法郎，需 3 个工作小时。', 'SARL / SUARL | 22 000 FCFA | Sous seing privé ou notarié | 3h ouvrables', 'https://monentreprise.bj/informer/couts-delais', 'APIEx, Benin''s business registration desk', '贝宁投资与出口促进局企业登记窗口', '2026-12-23T12:00:00Z'),
  ('BJ', 'visit', 'fee', 'A 30-day single-entry e-visa costs €50.', '30 天单次入境电子签证 50 欧元。', 'e-Visa-30 days - Single Entry: 50 EURO', 'https://evisa.bj/articles/costs-of-entry-visas-to-benin/8c948600-ca08-443e-bac9-33aae6583b54', 'Republic of Benin e-Visa', '贝宁共和国电子签证', '2026-12-23T12:00:00Z'),
  ('BJ', 'visit', 'fee', 'A 90-day multiple-entry e-visa costs €100.', '90 天多次入境电子签证 100 欧元。', 'e-Visa-90 days - Multiple Entry: 100 EURO', 'https://evisa.bj/articles/costs-of-entry-visas-to-benin/8c948600-ca08-443e-bac9-33aae6583b54', 'Republic of Benin e-Visa', '贝宁共和国电子签证', '2026-12-23T12:00:00Z'),
  ('BM', 'work', 'later', 'A refused or revoked permit can be appealed to the Immigration Appeal Tribunal within 7 days.', '工作许可被撤销后，可在 7 天内向移民上诉审裁处上诉。', 'The appeal must be submitted within seven (7) days of receipt of the notification of the revocation/withdrawal of the work permit.', 'https://www.gov.bm/files/media-library/20260511/eadf7caf-work_permit_policy_may_1_2026.pdf', 'Government of Bermuda', '百慕大政府', '2026-12-23T12:00:00Z'),
  ('BS', 'license', 'later', 'A business licence is renewed by January 31 each year.', '营业执照每年 1 月 31 日前续期。', 'Filing for renewals of business licences are due on or before 31st January for the succeeding year', 'https://inlandrevenue.finance.gov.bs/business-licence/fees-fines-and-penalties-bl/', 'Department of Inland Revenue, The Bahamas', '巴哈马国内税务局', '2026-12-23T12:00:00Z'),
  ('BS', 'license', 'fee', 'A new business pays $100 for its business licence.', '新设企业的营业执照税为 100 巴哈马元。', 'Business licence tax payable for a new business is $100; other than temporary businesses, occasional businesses and non-resident businesses.', 'https://inlandrevenue.finance.gov.bs/business-licence/fees-fines-and-penalties-bl/', 'Department of Inland Revenue, The Bahamas', '巴哈马国内税务局', '2026-12-23T12:00:00Z'),
  ('BS', 'license', 'time', 'A temporary business licence is processed within 7 working days once the requirements are met.', '材料齐全并获批后，临时营业执照在 7 个工作日内办理。', 'Once all requirements are met and approved, the application is then processed within 7 working days.', 'https://inlandrevenue.finance.gov.bs/business-licence/temporary-business-licence/', 'Department of Inland Revenue, The Bahamas', '巴哈马国内税务局', '2026-12-23T12:00:00Z'),
  ('BS', 'work', 'fee', 'An annual work permit application carries a $200 processing fee that isn''t refunded.', '年度工作许可申请须缴纳 200 巴哈马元手续费，不予退还。', '$200.00 non-refundable processing fee (payable by credit/debit card, postal money order, or bank certified cheque)', 'https://www.immigration.gov.bs/residence/annual-work-permit/', 'Department of Immigration, The Bahamas', '巴哈马移民局', '2026-12-23T12:00:00Z'),
  ('BS', 'work', 'rule', 'Employers show a labour certificate and newspaper advertisements for most positions first.', '多数职位须先提交劳工证明和报纸招聘广告。', 'LABOUR CERTIFICATES AND NEWSPAPER ADVERTISEMENTS ARE IMPORTANT TO THE WORK PERMIT PROCESS', 'https://www.immigration.gov.bs/residence/annual-work-permit/', 'Department of Immigration, The Bahamas', '巴哈马移民局', '2026-12-23T12:00:00Z'),
  ('BW', 'company', 'rule', 'A reserved company name holds for 30 working days, and the company must be registered in that time.', '核准保留的公司名称有效 30 个工作日，须在此期间完成注册。', 'The reserved name shall be valid for a period of 30 working days', 'https://www.cipa.co.bw/requirements-for-foreigners', 'Companies and Intellectual Property Authority, Botswana', '博茨瓦纳公司与知识产权局（CIPA）', '2026-12-23T12:00:00Z'),
  ('BZ', 'company', 'fee', 'Registering an international limited liability company costs US$150.', '登记国际有限责任公司收费 150 美元。', 'Registration of international Limited Liability Company | $150.00', 'https://bccar.bz/library/fees-schedule/', 'Belize Companies and Corporate Affairs Registry', '伯利兹公司与企业事务登记处', '2026-12-23T12:00:00Z'),
  ('BZ', 'foreign', 'rule', 'A company with foreign participants must register through a licensed registered agent.', '有外国参与者的公司，须通过持牌注册代理人办理登记。', 'Registration of a Foreign Company or a Company with Foreign participants must use a Licenced Registered Agent.', 'https://bccar.bz/services/company-incorporation/', 'Belize Companies and Corporate Affairs Registry', '伯利兹公司与企业事务登记处', '2026-12-23T12:00:00Z'),
  ('BZ', 'work', 'rule', 'A temporary employment permit is applied for at any Labour Department office, with a valid passport.', '临时就业许可向任一劳工部办事处申请，须持有效护照。', 'The submission of the application is to be done at any Labour Department Office.', 'https://immigration.gov.bz/permits/work-permit/', 'Department of Immigration, Belize', '伯利兹移民局', '2026-12-23T12:00:00Z'),
  ('CD', 'company', 'both', 'Registering a sole trader''s establishment costs US$40 and takes 3 days.', '个体经营者登记收费 40 美元，需 3 天。', 'Immatriculation d''un établissement (entrepreneur individuel). 40 USD ou équivalent en francs congolais Délai de traitement : 3 jours', 'https://eguce.net/tarifs', 'GUCE, the DR Congo''s one-stop shop for new companies', '刚果（金）企业设立一站式窗口（GUCE）', '2026-12-23T12:00:00Z'),
  ('CD', 'company', 'both', 'Registering an SARL set up by private deed costs US$90 and takes 3 days.', '以私署文书设立的有限责任公司（SARL）登记收费 90 美元，需 3 天。', 'Société à responsabilité limitée constituée par acte sous seing privé. 90 USD ou équivalent en francs congolais Délai de traitement : 3 jours', 'https://eguce.net/tarifs', 'GUCE, the DR Congo''s one-stop shop for new companies', '刚果（金）企业设立一站式窗口（GUCE）', '2026-12-23T12:00:00Z'),
  ('CI', 'visit', 'time', 'The answer to an e-visa request arrives by email within 48 working hours.', '电子签证申请的答复在 48 个工作小时内通过邮件发送。', 'Le requérant reçoit à son adresse électronique dans un délais de 48h jours ouvrables un document', 'https://snedai.com/e-visa/', 'SNEDAI, Côte d''Ivoire''s visa service', '科特迪瓦签证服务机构 SNEDAI', '2026-12-23T12:00:00Z'),
  ('CI', 'visit', 'fee', 'The e-visa costs €73, bank charges included.', '电子签证费用 73 欧元，含银行手续费。', 'L’original du reçu d’inscription des frais du visa est estimé à 73 Euros, y compris les frais bancaires', 'https://snedai.com/e-visa/', 'SNEDAI, Côte d''Ivoire''s visa service', '科特迪瓦签证服务机构 SNEDAI', '2026-12-23T12:00:00Z'),
  ('CY', 'license', 'time', 'The decision on a permit for business premises comes within four months of a complete application.', '经营场所许可的决定在材料齐全后四个月内作出。', 'You will be informed regarding the authorisation decision within four months of submitting your application and supporting documents.', 'https://businessincyprus.gov.cy/doing-business-in-cyprus/start-your-business/business-premises/', 'Business in Cyprus, the government''s portal', '塞浦路斯政府企业门户', '2026-12-23T12:00:00Z'),
  ('CZ', 'license', 'fee', 'Notifying a trade for the first time costs CZK 1,000, however many trades are notified together.', '首次申报营业收费 1,000 克朗，同时申报多项也只收一次。', 'CZK 1 000 for the notification of a trade upon entry into licensed trade.', 'https://rzp.gov.cz/pruvodce-podnikanim/en/164,259.html', 'Trade Licensing Register, Ministry of Industry and Trade, Czech Republic', '捷克工业和贸易部营业登记处', '2026-12-23T12:00:00Z'),
  ('CZ', 'license', 'time', 'The office enters the trade in the register and issues the extract within 5 working days.', '主管机关在 5 个工作日内完成登记并出具登记摘录。', 'issue the entrepreneur an extract within 5 working days from the date of receipt of the notification.', 'https://rzp.gov.cz/pruvodce-podnikanim/en/164,259.html', 'Trade Licensing Register, Ministry of Industry and Trade, Czech Republic', '捷克工业和贸易部营业登记处', '2026-12-23T12:00:00Z'),
  ('DJ', 'company', 'fee', 'The certificate of registration in the trade and companies register costs 5,000 Djibouti francs.', '商业与公司登记证明收费 5,000 吉布提法郎。', 'Attestation d’enregistrement au registre du commerce et des sociétés | 5000 FDJ', 'https://odpic.dj/tableau-recapitulatif-de-la-tarification-de-lodpic-pour-les-differents-actes-administratifs/', 'ODPIC, Djibouti''s commercial register office', '吉布提工业产权与商业登记局（ODPIC）', '2026-12-23T12:00:00Z'),
  ('DM', 'company', 'rule', 'An attorney must prepare the statutory declaration for incorporation.', '设立公司所需的法定声明须由律师准备。', 'Statutory declaration must be prepared by an Attorney.', 'https://investdominica.com/doing-business/start-a-business/', 'Invest Dominica Authority', '多米尼克投资局', '2026-12-23T12:00:00Z'),
  ('DM', 'company', 'fee', 'Incorporating a company costs EC$750.', '设立公司收费 750 东加勒比元。', 'A registration fee of EC$750 (US$277.00) must be paid at the Companies and Intellectual Property Office.', 'https://investdominica.com/doing-business/start-a-business/', 'Invest Dominica Authority', '多米尼克投资局', '2026-12-23T12:00:00Z'),
  ('DM', 'company', 'fee', 'Registering a business name costs EC$150.', '登记商号收费 150 东加勒比元。', 'A registration fee of EC$150.00 (US$57.00) must be paid at the Companies and Intellectual Property Office.', 'https://investdominica.com/doing-business/start-a-business/', 'Invest Dominica Authority', '多米尼克投资局', '2026-12-23T12:00:00Z'),
  ('DO', 'visit', 'fee', 'A single-entry tourist visa costs US$100 and a single-entry business visa US$150.', '单次旅游签证 100 美元，单次商务签证 150 美元。', 'Visa de Turismo Simple (TS) | US$100.00 Visa de Negocios Simple (NS) | US$150.00', 'https://servicios360.mirex.gob.do/tasas-consulares/', 'Ministry of Foreign Affairs, Dominican Republic', '多米尼加共和国外交部', '2026-12-23T12:00:00Z'),
  ('DO', 'work', 'fee', 'A business visa for work costs US$200.', '以工作为目的的商务签证（NM1）费用为 200 美元。', 'Visa de Negocios con Fines Laborales (NM1) | US$200.00', 'https://servicios360.mirex.gob.do/tasas-consulares/', 'Ministry of Foreign Affairs, Dominican Republic', '多米尼加共和国外交部', '2026-12-23T12:00:00Z'),
  ('DZ', 'company', 'fee', 'The company''s name is cleared first at the National Trade Register Centre, for 490 dinars.', '先到国家商业登记中心（CNRC）核准公司名称，费用 490 第纳尔。', 'Une somme de 490 dinars algériens doit être payée afin de couvrir les frais de recherche et de timbre fiscal.', 'https://aapi.dz/creation-dentreprise/', 'AAPI, Algeria''s investment promotion agency', '阿尔及利亚投资促进局（AAPI）', '2026-12-23T12:00:00Z'),
  ('EC', 'work', 'fee', 'A temporary investor residence visa costs US$50 to apply and US$270 once authorized.', '临时投资者居留签证：申请费 50 美元，获批后 270 美元。', 'Solicitud de Visa USD 50,00; Visa autorizada: USD 270,00.', 'https://www.gob.ec/mremh/tramites/concesion-visa-residencia-temporal-inversionista', 'Ministry of Foreign Affairs, Ecuador', '厄瓜多尔外交部', '2026-12-23T12:00:00Z'),
  ('ET', 'work', 'time', 'Most work permit applications for organizations take about 5 to 10 business days.', '机构类工作许可申请多数约需 5 至 10 个工作日。', 'Generally, it takes about 5 to 10 business days for most applications, but some may take longer.', 'https://ics.gov.et/services/ngo-work-permit/', 'Immigration and Citizenship Service, Ethiopia', '埃塞俄比亚移民与公民服务局', '2026-12-23T12:00:00Z'),
  ('FJ', 'work', 'rule', 'A non-citizen needs a work permit before taking up employment, applied for online through IMMI HUB.', '非公民须先取得工作许可才能就业，通过 IMMI HUB 在线申请。', 'Non-citizens need a work permit before taking up employment in Fiji.', 'https://www.immigration.gov.fj/work-permits', 'Ministry of Immigration, Fiji', '斐济移民部', '2026-12-23T12:00:00Z'),
  ('FK', 'visit', 'rule', 'Visitors need medical insurance covering evacuation to at least US$2,000,000.', '访客须持有医疗保险，其中医疗转运保额至少 2,000,000 美元。', 'Adequate medical insurance for the duration of the intended stay to cover aero-medical evacuation costs to a minimum value of USD 2,000,000 equivalent.', 'https://www.gov.fk/customs/visitor-permit/', 'Falkland Islands Government, Customs and Immigration', '福克兰群岛政府海关与移民局', '2026-12-23T12:00:00Z'),
  ('GG', 'work', 'fee', 'A visa on a Guernsey work permit costs £819, for holders of a Long-Term Employment Permit.', '持长期就业许可者申请根西岛工作签证，费用 819 英镑。', 'Work Permit for the Bailiwick of Guernsey - £819', 'https://www.gov.gg/CHttpHandler.ashx?id=142026&p=0', 'States of Guernsey', '根西岛政府', '2026-12-23T12:00:00Z'),
  ('GH', 'company', 'later', 'Annual returns are due at GHS 175 after the first 18 months, then every year.', '成立满 18 个月后须提交年度申报，费用 175 塞地，此后每年一次。', 'Mandatory filing of Annual Returns at a fee of GHS 175 together with a financial statement after 18 months of incorporation and subsequently every year.', 'https://orc.gov.gh/service-incorporation-of-company-limited-by-shares.php', 'Office of the Registrar of Companies, Ghana', '加纳公司注册处', '2026-12-23T12:00:00Z'),
  ('GH', 'company', 'fee', 'Incorporating a company limited by shares costs GHS 585.', '设立股份有限责任公司收费 585 塞地。', 'Pay Incorporation and filing fee of GHS 585 at the in-house bank.', 'https://orc.gov.gh/service-incorporation-of-company-limited-by-shares.php', 'Office of the Registrar of Companies, Ghana', '加纳公司注册处', '2026-12-23T12:00:00Z'),
  ('GH', 'foreign', 'rule', 'A wholly foreign-owned service company needs stated capital of at least US$500,000.', '外商独资的服务业公司，注册资本至少 500,000 美元。', 'Minimum stated capital of USD 500,000 or its equivalent in Ghana Cedis at the prevailing Bank Rate.', 'https://orc.gov.gh/service-incorporation-of-company-unlimited-by-shares.php', 'Office of the Registrar of Companies, Ghana', '加纳公司注册处', '2026-12-23T12:00:00Z'),
  ('GH', 'foreign', 'rule', 'A wholly foreign-owned trading company, retail included, needs stated capital of at least US$1,000,000.', '外商独资的贸易公司（含零售），注册资本至少 1,000,000 美元。', 'Minimum of stated capital of USD 1,000,000 or its equivalent in Ghana Cedis at the prevailing Bank Rate.', 'https://orc.gov.gh/service-incorporation-of-company-unlimited-by-shares.php', 'Office of the Registrar of Companies, Ghana', '加纳公司注册处', '2026-12-23T12:00:00Z'),
  ('GH', 'foreign', 'rule', 'Any business with foreign participation also registers with the Ghana Investment Promotion Centre.', '有外资参与的企业还须在加纳投资促进中心（GIPC）登记。', 'All enterprises in the country with foreign participation are required to register with the Ghana Investment Promotion Centre (GIPC) for an Investment Certificate and any other permits from relevant institutions.', 'https://orc.gov.gh/service-incorporation-of-company-unlimited-by-shares.php', 'Office of the Registrar of Companies, Ghana', '加纳公司注册处', '2026-12-23T12:00:00Z'),
  ('GW', 'visit', 'fee', 'A 30-day single-entry visa costs €61.45 plus a €2.50 online fee.', '30 天单次签证 61.45 欧元，另加 2.50 欧元在线手续费。', 'Short Stay Visa | SINGLE | 30 days | 61.45 € + 2.50 €', 'https://rgb-visa.com/Fees.html', 'Guinea-Bissau visa service', '几内亚比绍签证服务', '2026-12-23T12:00:00Z'),
  ('HN', 'visit', 'fee', 'A consulted visa costs US$100 a person.', '需经审核的签证每人 100 美元。', 'Pago de $100 por persona.', 'https://inm.gob.hn/secretaria-general', 'National Institute of Migration, Honduras', '洪都拉斯国家移民局', '2026-12-23T12:00:00Z'),
  ('HT', 'visit', 'rule', 'Tourists can stay up to 90 days; longer needs a residence permit.', '游客最长可停留 90 天；更长时间须办理居留许可。', 'Tourists can stay in Haiti for up to 90 days.', 'https://cfihaiti.com/index_php/haiti-snapshot/visa-permits', 'CFI, Haiti''s investment center', '海地投资便利化中心（CFI）', '2026-12-23T12:00:00Z'),
  ('HT', 'work', 'rule', 'Working more than 90 days needs a work permit.', '工作超过 90 天须办理工作许可。', 'Foreigners that work more than three months or 90 days must obtain a work permit.', 'https://cfihaiti.com/index_php/haiti-snapshot/visa-permits', 'CFI, Haiti''s investment center', '海地投资便利化中心（CFI）', '2026-12-23T12:00:00Z'),
  ('IM', 'company', 'both', 'Standard incorporation takes 48 hours and costs £100.', '标准公司设立 48 小时内完成，费用 100 英镑。', 'Standard incorporation of a Company occurs within 48 hours of receipt of these documents, and costs £100', 'https://www.gov.im/categories/business-and-industries/companies-registry/fees', 'Isle of Man Government', '马恩岛政府', '2026-12-23T12:00:00Z'),
  ('IM', 'work', 'fee', 'A work permit application costs £60, however long the permit runs.', '工作许可申请费 60 英镑，与许可期限无关。', 'An application for the grant or renewal of a work permit must be accompanied by a fee of £60.', 'https://www.gov.im/categories/working-in-the-isle-of-man/work-permits/work-permit-fees', 'Isle of Man Government', '马恩岛政府', '2026-12-23T12:00:00Z'),
  ('IS', 'company', 'time', 'A private limited company registered online generally takes 3 to 5 working days.', '在线登记私人有限公司一般需要 3 至 5 个工作日。', 'The general processing time for electronic applications is 3-5 working days.', 'https://www.skatturinn.is/english/company-registration/register-a-company/', 'Iceland Revenue and Customs, Register of Enterprises', '冰岛税务与海关局企业登记处', '2026-12-23T12:00:00Z'),
  ('IS', 'company', 'time', 'Online registration needs an Icelandic electronic ID for everyone involved; on paper it takes about 2 to 3 weeks.', '在线登记要求所有相关人员持有冰岛电子身份；纸质办理约需 2 至 3 周。', 'Processing time for an application for registration of a private limited company is generally about 2-3 weeks from the date of submission to the company register', 'https://www.skatturinn.is/english/company-registration/register-a-company/private-limited-companies/', 'Iceland Revenue and Customs, Register of Enterprises', '冰岛税务与海关局企业登记处', '2026-12-23T12:00:00Z'),
  ('IS', 'work', 'fee', 'A provisional residence and work permit costs ISK 40,000.', '临时居留与工作许可费用为 40,000 冰岛克朗。', 'Provisional residence and work permit | 40.000 ISK', 'https://island.is/en/o/directorate-of-immigration/fees', 'Directorate of Immigration, Iceland', '冰岛移民局', '2026-12-23T12:00:00Z'),
  ('JE', 'company', 'time', 'The registry approves an incorporation in between 2 hours and 5 days, depending on risk and the service level paid for.', '公司设立的审批需 2 小时至 5 天，取决于风险因素和所付费的服务等级。', 'the incorporation approval process can take between 2 hours and 5 days depending on the risk factors, the service level selected and paid for', 'https://www.jerseyfsc.org/registry/register-or-make-a-change/incorporate-a-company/', 'Jersey Financial Services Commission', '泽西岛金融服务委员会', '2026-12-23T12:00:00Z'),
  ('JM', 'visit', 'fee', 'A visa issued at the port of entry costs US$100.', '在入境口岸签发的签证收费 100 美元。', 'Port of Entry Visa | US$100.00', 'https://www.pica.gov.jm/immigration/fees', 'Passport, Immigration and Citizenship Agency, Jamaica', '牙买加护照、移民与公民局（PICA）', '2026-12-23T12:00:00Z'),
  ('KG', 'visit', 'time', 'An e-visa application is reviewed in 5 working days once the file is complete.', '电子签证材料齐全后，审核需 5 个工作日。', 'The application review period 5 working days starts from the moment of correcting all the necessary information or adding the necessary package of documents.', 'https://www.evisa.e-gov.kg/get_information.php?lng=en', 'Kyrgyz Republic e-Visa', '吉尔吉斯共和国电子签证', '2026-12-23T12:00:00Z'),
  ('KR', 'company', 'time', 'Notifying the incorporation and registering the business at the tax office takes 4 or 5 days.', '向税务署办理法人设立申报和营业登记需 4 至 5 天。', 'Notification of Incorporation and Business Registration Tax office(Within 4 or 5 days)', 'https://www.investkorea.org/ik-en/cntnts/i-351/web.do', 'Invest Korea (KOTRA)', '韩国投资促进机构 Invest Korea（KOTRA）', '2026-12-23T12:00:00Z'),
  ('KR', 'foreign', 'rule', 'A foreign-invested company needs an investment of at least KRW 100 million.', '外商投资企业的最低投资额为 1 亿韩元。', 'Minimum Investment Amount | KRW 100 million', 'https://www.investkorea.org/ik-en/cntnts/i-341/web.do', 'Invest Korea (KOTRA)', '韩国投资促进机构 Invest Korea（KOTRA）', '2026-12-23T12:00:00Z'),
  ('KW', 'foreign', 'time', 'Kuwait''s investment authority answers a foreign investor''s application request within 3 business days.', '科威特直接投资促进局在 3 个工作日内答复外国投资者提交的申请意向表。', 'Feedback on the Application Request Form submission will be given within 3 business days', 'https://kdipa.gov.kw/investors-service-center/investment-licensing-procedures/', 'Kuwait Direct Investment Promotion Authority', '科威特直接投资促进局（KDIPA）', '2026-12-23T12:00:00Z'),
  ('KY', 'license', 'time', 'The Trade & Business Licensing Board''s decision comes by email within 5 to 15 business days of its review.', '贸易与商业许可委员会审核后，5 至 15 个工作日内通过邮件通知决定。', 'Once an application is reviewed by the Board, a decision will be communicated to the applicant via email within 5 - 15 business days.', 'https://www.dci.gov.ky/apply-for-business-licence', 'Department of Commerce and Investment, Cayman Islands', '开曼群岛商务与投资局', '2026-12-23T12:00:00Z'),
  ('KZ', 'company', 'time', 'An LLP with one founder registers online at eGov.kz in up to 1 business day.', '单一创办人的有限责任合伙（LLP）可在 eGov.kz 在线登记，最长 1 个工作日。', 'suitable for LLPs with one founder, takes up to 1 business day.', 'https://abai.invest.gov.kz/invest-guide/business-starting/registratsiya-yuridicheskikh-lits', 'Kazakh Invest, Kazakhstan''s investment agency', '哈萨克斯坦国家投资公司（Kazakh Invest）', '2026-12-23T12:00:00Z'),
  ('LA', 'visit', 'time', 'The e-visa usually takes 3 working days after the fee is paid.', '缴费后，电子签证通常需 3 个工作日。', 'The processing time of the eVisa is usually 03 working days after submitting the application and pay the visa fee', 'https://laoevisa.gov.la/info', 'Ministry of Foreign Affairs, Lao PDR', '老挝外交部', '2026-12-23T12:00:00Z'),
  ('LB', 'work', 'fee', 'An annual work residence permit in category 1 costs LBP 108,000,000.', '第 1 类年度工作居留许可收费 108,000,000 黎镑。', 'Annual Work Residence Permit (Category 1) and family members | LBP 108,000,000', 'https://www.general-security.gov.lb/en/posts/169', 'General Security, Lebanon', '黎巴嫩公共安全总局', '2026-12-23T12:00:00Z'),
  ('LB', 'work', 'fee', 'An annual work residence permit in category 2 costs LBP 72,000,000.', '第 2 类年度工作居留许可收费 72,000,000 黎镑。', 'Annual Work Residence Permit (Category 2) and family members | LBP 72,000,000', 'https://www.general-security.gov.lb/en/posts/169', 'General Security, Lebanon', '黎巴嫩公共安全总局', '2026-12-23T12:00:00Z'),
  ('LK', 'visit', 'fee', 'From May 25, 2026, nationals of 40 listed countries get a free 30-day tourist visa (ETA).', '自 2026 年 5 月 25 日起，40 个指定国家的公民可免费获得 30 天旅游签证（ETA）。', 'With effect from 25.05.2026, nationals of the following 40 countries are eligible to obtain tourist visa (ETA) free-of-charge for a period of 30 days.', 'https://eta.gov.lk/slvisa/', 'Department of Immigration and Emigration, Sri Lanka', '斯里兰卡移民局', '2026-12-23T12:00:00Z'),
  ('LS', 'company', 'rule', 'Companies are incorporated online, on a register open at any hour.', '公司可随时在线注册。', 'The Company register is an online register available to the public 24 hours a day, 7 days a week, for incorporating and maintaining companies', 'https://www.companies.org.ls/', 'Ministry of Trade & Industry, Lesotho', '莱索托贸易与工业部', '2026-12-23T12:00:00Z'),
  ('LU', 'license', 'fee', 'A business permit carries a stamp duty of €50.', '营业许可的印花税为 50 欧元。', 'The stamp duty for the issue of a business permit amounts to EUR 50.', 'https://guichet.public.lu/en/entreprises/creation-developpement/autorisation-etablissement/autorisation-honorabilite/autorisation-etablissement.html', 'Guichet.lu, Luxembourg''s government portal', '卢森堡政府门户 Guichet.lu', '2026-12-23T12:00:00Z'),
  ('LV', 'company', 'time', 'A simple registration takes 1 to 3 working days; some take 15 working days or up to 2 months.', '简单登记需 1 至 3 个工作日；部分业务需 15 个工作日，最长可达 2 个月。', 'In simple cases, it may take 1–3 working days, while certain services may take up to 15 working days or even up to 2 months.', 'https://www.ur.gov.lv/en/services/register-company-organisation-contract-commercial-pledge', 'Register of Enterprises of the Republic of Latvia', '拉脱维亚企业登记局', '2026-12-23T12:00:00Z'),
  ('LV', 'company', 'rule', 'From January 7, 2027, applications to the register must be filed electronically.', '自 2027 年 1 月 7 日起，向企业登记局提交的申请须以电子方式办理。', 'From 7 January 2027, the procedure for submitting applications to the Register of Enterprises of the Republic of Latvia will change.', 'https://www.ur.gov.lv/en/article/what-you-need-know-about-submitting-applications-register-enterprises-2027', 'Register of Enterprises of the Republic of Latvia', '拉脱维亚企业登记局', '2026-12-23T12:00:00Z'),
  ('LY', 'foreign', 'time', 'A foreign company''s representative office usually takes up to 10 working days, with documents translated and legalized by a Libyan embassy.', '外国公司代表处通常最长需要 10 个工作日，文件须翻译并经利比亚使领馆认证。', 'تختلف المدة حسب اكتمال الوثائق، وتصل عادةً إلى 10 أيام عمل من تاريخ تقديم الطلب، شرط أن تكون الوثائق مترجمة ومصدّقة من السفارة أو القنصلية الليبية.', 'https://economy.gov.ly/foreign-company-rep-office', 'Ministry of Economy and Trade, Libya', '利比亚经济与贸易部', '2026-12-23T12:00:00Z'),
  ('MD', 'work', 'both', 'A residence document costs 350 lei plus a 150 lei state fee and takes 20 working days.', '居留证件费用 350 列伊，另加国家规费 150 列伊，需 20 个工作日。', '350 MDL (GIM fee) +150 MDL (state fee) – 20 working days', 'https://igm.gov.md/en/services/foreigners-documentation', 'General Inspectorate for Migration, Moldova', '摩尔多瓦移民总局', '2026-12-23T12:00:00Z'),
  ('MG', 'work', 'fee', 'Examining a work permit file costs €100.', '工作许可材料审查费为 100 欧元。', 'Frais d’instruction de dossiers = 100 €', 'https://edbm.mg/uploads/documents/1_v8permisdetravail-1789238980000-4670.pdf', 'EDBM, Madagascar''s economic development board', '马达加斯加经济发展委员会（EDBM）', '2026-12-23T12:00:00Z'),
  ('ML', 'foreign', 'time', 'Approval under the investment code is granted within 20 working days; with no answer by then, it counts as granted.', '投资法项下的批准在 20 个工作日内作出；逾期未答复视为批准。', 'L’agrément est accordé par arrêté du Ministre chargé de la Promotion des Investissements dans un délai de vingt (20) jours ouvrables à compter de la date de réception du dossier.', 'https://apimali.gov.ml/services-des-agrements/', 'API-Mali, Mali''s investment promotion agency', '马里投资促进局（API-Mali）', '2026-12-23T12:00:00Z'),
  ('MR', 'company', 'time', 'A company is registered within 48 working hours once every document is in.', '材料齐全后，公司登记在 48 个工作小时内完成。', 'L’enregistrement d’une société est effectué dans un délai de 48 heures ouvrables après la soumission de tous les documents requis.', 'https://apim.gov.mr/fr/services-aux-investisseurs/creation-dentreprise/', 'APIM, Mauritania''s investment promotion agency', '毛里塔尼亚投资促进局（APIM）', '2026-12-23T12:00:00Z'),
  ('MU', 'work', 'fee', 'An Occupation Permit application costs US$50, not refundable, since December 1, 2025.', '自 2025 年 12 月 1 日起，职业许可申请费为 50 美元，不予退还。', 'Please be informed that an application fee of USD 50 (non-refundable) is effective as from 01 December 2025 for all Occupation Permit and Retired Residence Permit applications.', 'https://residency.mu/', 'Economic Development Board, Mauritius', '毛里求斯经济发展局', '2026-12-23T12:00:00Z'),
  ('MV', 'work', 'rule', 'The employer obtains the work e-visa within 15 days of the employee''s arrival.', '雇主须在员工抵达后 15 天内办妥工作电子签证。', 'The employer or authorized representative must apply for and obtain the Work e-Visa within fifteen (15) days of the employee''s arrival in the Maldives on a valid Entry Pass (Work Permit)', 'https://www.immigration.gov.mv/visa/work-visa', 'Maldives Immigration', '马尔代夫移民局', '2026-12-23T12:00:00Z'),
  ('MW', 'visit', 'rule', 'A visitor''s or business visit permit lasts 30 days and can be extended for 60 more.', '访客或商务访问许可有效 30 天，可再延长 60 天。', 'It is valid for 30 days which may be extended for a further 60 days upon application and payment of appropriate fees.', 'https://www.immigration.gov.mw/permits/', 'Department of Immigration, Malawi', '马拉维移民局', '2026-12-23T12:00:00Z'),
  ('MW', 'work', 'rule', 'A temporary employment permit is decided by the minister after a committee; its fees are due within 30 days of approval.', '临时就业许可经委员会审议后由部长决定；获批后须在 30 天内缴费。', 'If approved one will be required to pay the appropriate fees within 30 days from date of notification.', 'https://www.immigration.gov.mw/permits/temporary-employee-permit/', 'Department of Immigration, Malawi', '马拉维移民局', '2026-12-23T12:00:00Z'),
  ('NA', 'foreign', 'rule', 'Anyone with a valid passport and identity documents can register a business, foreign nationals included.', '持有效护照和身份证件者均可登记企业，外国公民也可以。', 'Anyone with a valid passport and identity documents can register a business in Namibia, including Namibian citizens and foreign nationals.', 'https://www.bipa.na/business-registration/', 'Business and Intellectual Property Authority, Namibia', '纳米比亚商业与知识产权局（BIPA）', '2026-12-23T12:00:00Z'),
  ('NA', 'work', 'fee', 'An investor''s employment permit costs N$2,600 a year, paid once it is approved.', '投资者就业许可每年 2,600 纳元，获批后缴纳。', 'The applicable Investor Permit fee is N$2,600.00, payable upon approval.', 'https://nipdb.com/investorpermit', 'Namibia Investment Promotion and Development Board', '纳米比亚投资促进与发展委员会（NIPDB）', '2026-12-23T12:00:00Z'),
  ('NA', 'work', 'time', 'The investment board aims to pass an investor permit application to immigration within 30 working days.', '投资委员会争取在 30 个工作日内将投资者许可申请转交移民部门。', 'NIPDB aims to complete its assessment and evaluation and submit the application to MHAISS within 30 working days.', 'https://nipdb.com/investorpermit', 'Namibia Investment Promotion and Development Board', '纳米比亚投资促进与发展委员会（NIPDB）', '2026-12-23T12:00:00Z'),
  ('PG', 'visit', 'rule', 'The visa fee is paid online before the application goes in; if approved at once, the authority to travel comes by email.', '须先在线缴纳签证费，申请才会提交；若自动获批，旅行许可将以电子邮件发送。', 'The visa fee must then be paid before the application is automatically submitted.', 'https://evisa.ica.gov.pg/evisa/account/Apply?ReturnUrl=%2fevisa%2f', 'Immigration and Citizenship Authority, Papua New Guinea', '巴布亚新几内亚移民与公民局', '2026-12-23T12:00:00Z'),
  ('PK', 'company', 'fee', 'Costs are PKR 200 to reserve the name, PKR 400 to file, and PKR 1,000 to register online with capital under PKR 100,000.', '费用：名称保留 200 卢比，申报 400 卢比，资本低于 100,000 卢比的在线登记 1,000 卢比。', 'Name reservation fee (PKR 200) + Filing fee (PKR 400) + Registration fee (for online submission: PKR 1,000 for capital below PKR 100,000', 'https://invest.gov.pk/starting-business', 'Board of Investment, Pakistan', '巴基斯坦投资委员会', '2026-12-23T12:00:00Z'),
  ('PK', 'visit', 'fee', 'Nationals of China, Japan, Malaysia, the UAE and some other countries pay no visa fee, work visas aside.', '中国、日本、马来西亚、阿联酋等国公民免收签证费（工作签证除外）。', 'No visa fee is being charged from the nationals of Afghanistan, China, Japan, Iceland, North Korea, Slovakia, Malaysia, UAE & Saudi Arabia (except work visa fee).', 'https://dgip.gov.pk//visa/fee.php', 'Directorate General of Immigration & Passports, Pakistan', '巴基斯坦移民与护照总局', '2026-12-23T12:00:00Z'),
  ('PK', 'work', 'fee', 'A single-entry business or work visa costs US$100 for every country, and double for multiple entries.', '商务或工作单次签证对所有国家均收费 100 美元，多次入境加倍。', 'In the categories of Business and Work SE visa fee will be charged @100 USD for all countries and 200% of SE visa fee will be charged in case of multiple entries.', 'https://dgip.gov.pk//visa/fee.php', 'Directorate General of Immigration & Passports, Pakistan', '巴基斯坦移民与护照总局', '2026-12-23T12:00:00Z'),
  ('QA', 'visit', 'fee', 'A tourist visa applied for on the Hayya platform costs QAR 100.', '通过 Hayya 平台申请旅游签证，费用 100 里亚尔。', 'Visas can be applied for on the Hayya platform for a cost of QAR 100.', 'https://visitqatar.com/intl-en/plan-your-trip/visas', 'Visit Qatar, Qatar''s tourism authority', '卡塔尔旅游局', '2026-12-23T12:00:00Z'),
  ('SB', 'foreign', 'time', 'A foreign investor''s application can be approved within five working days or less.', '外国投资者的申请可在五个工作日或更短时间内获批。', 'foreign investor applications can now be processed and approved within five working days or less.', 'https://commerce.gov.sb/foreign-investment/', 'Ministry of Commerce, Solomon Islands', '所罗门群岛商业部', '2026-12-23T12:00:00Z'),
  ('SB', 'work', 'rule', 'A foreign worker normally applies for the permit from outside the Solomon Islands.', '外籍员工通常须在所罗门群岛境外申请工作许可。', 'Applicants should normally be outside Solomon Islands, except in cases of renewal, spousal applications, or exempted transfers.', 'https://commerce.gov.sb/work-permit/', 'Ministry of Commerce, Solomon Islands', '所罗门群岛商业部', '2026-12-23T12:00:00Z'),
  ('SC', 'license', 'time', 'The Seychelles Licensing Authority must deal with a licence application within 14 days.', '塞舌尔许可管理局须在 14 天内处理许可申请。', 'In accordance with the provisions of the Licensing Act, SLA must deal with a license application within 14 days', 'https://www.sla.gov.sc/business-license-application/', 'Seychelles Licensing Authority', '塞舌尔许可管理局', '2026-12-23T12:00:00Z'),
  ('SC', 'work', 'rule', 'Every foreign worker needs a Gainful Occupation Permit, paid or unpaid, full or part time.', '所有外籍劳动者都须持有就业许可（GOP），无论全职兼职、有无报酬。', 'All expatriate workers in Seychelles require a Gainful Occupation Permit (GOP).', 'https://www.ics.gov.sc/', 'Immigration and Civil Status, Seychelles', '塞舌尔移民与民事登记部', '2026-12-23T12:00:00Z'),
  ('SI', 'company', 'fee', 'Setting up a simple limited company through the government''s SPOT point or portal is free.', '通过政府 SPOT 窗口或门户设立简单有限责任公司免费。', 'The establishment procedure at the SPOT point and via Slovenian Business Point portal is free of charge.', 'https://spot.gov.si/en/info/how-can-non-eu-nationals-start-a-business-in-slovenia', 'SPOT, Slovenia''s business point', '斯洛文尼亚政府企业服务窗口（SPOT）', '2026-12-23T12:00:00Z'),
  ('SK', 'company', 'time', 'The Commercial Register enters a new company within 2 working days.', '商业登记处在 2 个工作日内完成公司登记。', 'The deadline for registration of a commercial company in the Commercial Register is 2 working days.', 'https://www.slovensko.sk/en/life-situation/life-situation/_setting-up-a-company/', 'slovensko.sk, Slovakia''s government portal', '斯洛伐克政府门户 slovensko.sk', '2026-12-23T12:00:00Z'),
  ('SK', 'license', 'time', 'A trade licence is issued within 3 working days of receiving every document.', '材料齐全后，营业许可在 3 个工作日内签发。', 'The trade licence shall be issued within 3 working days from the receipt of all the required documents for registering a trade.', 'https://www.slovensko.sk/en/life-situation/life-situation/_setting-up-a-company/', 'slovensko.sk, Slovakia''s government portal', '斯洛伐克政府门户 slovensko.sk', '2026-12-23T12:00:00Z'),
  ('SO', 'company', 'fee', 'Registering a foreign company costs US$50.', '外国公司登记收费 50 美元。', 'Foreign Company | Business/Company Registration | $50.00', 'https://ebusiness.gov.so/fees', 'Ministry of Commerce and Industry, Somalia', '索马里商业与工业部', '2026-12-23T12:00:00Z'),
  ('SO', 'license', 'fee', 'A general food and hospitality licence in Banaadir costs $300.', '巴纳迪尔地区的餐饮与接待服务许可证收费 300 美元。', 'Adeega Cuntada iyo Hoyga Guud (General Food & Hospitality Services) Banaadir | Food & Hospitality | $300.00', 'https://ebusiness.gov.so/fees', 'eBusiness Somalia, Federal Republic of Somalia', '索马里联邦共和国 eBusiness 平台', '2026-12-23T12:00:00Z'),
  ('SS', 'work', 'fee', 'The work permit application form costs US$100, and the passport must stay valid through the year of application.', '工作许可申请表费用 100 美元，护照在申请当年须保持有效。', 'An application form is issued for the alien to fill (cost of application) form is $ 100.', 'https://mol.gov.ss/page/work-permit-applications', 'Ministry of Labour, South Sudan', '南苏丹劳工部', '2026-12-23T12:00:00Z'),
  ('SV', 'work', 'later', 'Extending a business person''s temporary residence is decided within 45 working days.', '商务人士临时居留延期在 45 个工作日内答复。', 'PLAZO MÁXIMO PARA DAR RESPUESTA A LA PETICIÓN: 45 días hábiles siempre y cuando cumplan con todos los requisitos.', 'https://www.migracion.gob.sv/wp-content/uploads/2022/01/F.20-PRORROGA-RESIDENCIA-TEMPORAL-PARA-PERSONAS-DE-NEGOCIOS-V6.pdf', 'Directorate General of Migration, El Salvador', '萨尔瓦多移民总局', '2026-12-23T12:00:00Z'),
  ('SX', 'company', 'fee', 'Registering a company at the Chamber costs 315 guilders, or US$175, and a notary must do it.', '在工商会登记公司收费 315 盾（175 美元），须由公证人办理。', 'Registration Fee Fls. 315.00 / $ 175.00', 'https://www.chamberofcommerce.sx/?page_id=2413', 'St. Maarten Chamber of Commerce & Industry', '荷属圣马丁工商会', '2026-12-23T12:00:00Z'),
  ('TC', 'work', 'rule', 'The balance of the work permit fee is due within 21 working days of approval, or the decision is withdrawn.', '工作许可获批后须在 21 个工作日内缴清余款，否则决定自动撤回。', 'You will be required to pay this amount within 21 working days after receiving notification that the work permit has been approved.', 'https://gov.tc/bordercontrol/services/work-permits', 'Turks and Caicos Islands Government', '特克斯和凯科斯群岛政府', '2026-12-23T12:00:00Z'),
  ('TL', 'company', 'both', 'Registering a business is free and takes 1 to 5 days.', '企业登记免费，需 1 至 5 天。', 'The registration process may take 1 to 5 days and this is in accordance with the article 25.º', 'https://serve.gov.tl/', 'SERVE, Timor-Leste''s business registration service', '东帝汶企业登记服务机构（SERVE）', '2026-12-23T12:00:00Z'),
  ('TL', 'foreign', 'rule', 'A foreign branch needs share capital of at least US$5,000.', '外国公司分支机构的最低资本为 5,000 美元。', 'for Foreign Branch or Permanent Representative, the minimum share capital is US$ 5,000.00', 'https://serve.gov.tl/', 'SERVE, Timor-Leste''s business registration service', '东帝汶企业登记服务机构（SERVE）', '2026-12-23T12:00:00Z'),
  ('TL', 'work', 'fee', 'A temporary stay visa costs US$50, in cash, for the first application and each extension.', '临时停留签证首次申请和每次延期均为 50 美元，现金支付。', 'The fee for initial application and any extension is US$50, payable in cash at the time of application.', 'https://migracao.gov.tl/wp/temporary-stay-visa/', 'Migration Service, Timor-Leste', '东帝汶移民局', '2026-12-23T12:00:00Z'),
  ('TM', 'visit', 'fee', 'A visa for up to 20 days costs US$30.', '停留不超过 20 天的签证费用为 30 美元。', 'up to 20 days - 30 USD', 'https://mfa.gov.tm/en/articles/684?breadcrumbs=no', 'Ministry of Foreign Affairs of Turkmenistan', '土库曼斯坦外交部', '2026-12-23T12:00:00Z'),
  ('TM', 'visit', 'time', 'Consular offices act within 10 calendar days of receiving the documents.', '领事机构在收到材料后 10 个日历日内办理。', 'Consular actions are carried out within 10 calendar days from the moment the documents are received by the institution that performs them.', 'https://mfa.gov.tm/en/articles/684?breadcrumbs=no', 'Ministry of Foreign Affairs of Turkmenistan', '土库曼斯坦外交部', '2026-12-23T12:00:00Z'),
  ('TT', 'work', 'rule', 'No work permit is needed for a visit of 30 days or less within 12 months.', '12 个月内停留不超过 30 天无需工作许可。', 'If your visit is for 30 days or less within a 12-month period, you do not need a work permit.', 'https://ttconnect.gov.tt/work-permit/', 'Government of Trinidad and Tobago, ttconnect', '特立尼达和多巴哥政府 ttconnect', '2026-12-23T12:00:00Z'),
  ('VU', 'work', 'fee', 'A temporary work permit, for up to 4 months, costs VT 60,000.', '临时工作许可（最长 4 个月）收费 60,000 瓦图。', 'any employer who wish to employ a non-citizen worker for up to 4 months must apply for a Temporary Work Permit and pay the total fee of VT 60,000 to the Department of Labour.', 'https://dol.gov.vu/index.php/directives/121-directive-on-the-implementation-of-fees-for-temporary-and-exemption-work-permits', 'Department of Labour, Vanuatu', '瓦努阿图劳工局', '2026-12-23T12:00:00Z'),
  ('WS', 'company', 'later', 'Filing a company''s papers late costs SAT$50 within 25 working days of the deadline, then SAT$150.', '公司文件逾期提交：截止日后 25 个工作日内罚 50 塔拉，此后罚 150 塔拉。', 'Penalties for late filing: SAT$50 if delivered within 25 working days of the deadline; SAT$150 if delivered later.', 'https://www.mcil.gov.ws/services/business-registration', 'Ministry of Commerce, Industry and Labour, Samoa', '萨摩亚商业、工业与劳工部', '2026-12-23T12:00:00Z'),
  ('WS', 'company', 'fee', 'Registering a company costs SAT$250.', '公司登记收费 250 塔拉。', 'Application to register a company (s.6) | SAT$250', 'https://www.mcil.gov.ws/services/business-registration', 'Ministry of Commerce, Industry and Labour, Samoa', '萨摩亚商业、工业与劳工部', '2026-12-23T12:00:00Z'),
  ('WS', 'foreign', 'rule', 'A foreign investor also needs a Foreign Investment Certificate, renewed every year.', '外国投资者还需办理外商投资证书，每年续期。', 'company registration (online) and your Foreign Investment Certificate (renewed annually).', 'https://www.mcil.gov.ws/services/business-registration', 'Ministry of Commerce, Industry and Labour, Samoa', '萨摩亚商业、工业与劳工部', '2026-12-23T12:00:00Z'),
  ('ZM', 'company', 'fee', 'A foreign company names someone resident in Zambia as its documentary agent; the application fee is ZMW 4,166.', '外国公司须指定一名赞比亚居民为文书代理人；申请费 4,166 克瓦查。', 'The application fee to be paid upon completion of the process is ZMW 4,166.', 'https://zda.org.zm/starting-a-business/', 'Zambia Development Agency', '赞比亚发展署', '2026-12-23T12:00:00Z')
on conflict (cc, topic, url, quote) do nothing;

do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then return; end if;
  perform cron.unschedule(j.jobid) from cron.job j where j.jobname in ('placetta-world', 'placetta-world-runs');
  perform cron.schedule('placetta-world-runs', '43 4 * * *', $c$delete from public.world_runs where at < now() - interval '180 days'$c$);
end $$;
