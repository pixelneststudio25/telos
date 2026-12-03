-- Telos push backend. Safe to run on top of the old Nexus setup.
-- Replace CHANGE_ME (once, near the bottom) with your CRON_SECRET.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists devices(secret text primary key, sub jsonb not null, tz text not null default 'UTC', updated_at timestamptz default now());
create table if not exists reminders(id bigserial primary key, secret text references devices(secret) on delete cascade, habit_id text, title text, at text, days int[], last_sent date);
alter table devices add column if not exists evening_at text;
alter table devices add column if not exists recap_dow int;
alter table devices add column if not exists recap_at text;
alter table devices add column if not exists open_date date;
alter table devices add column if not exists open_names text[] default '{}';
alter table devices add column if not exists recap_body text;
alter table devices add column if not exists last_evening date;
alter table devices add column if not exists last_recap date;
alter table devices enable row level security;
alter table reminders enable row level security;

create or replace function register_device(p_secret text,p_sub jsonb,p_tz text) returns void language sql security definer set search_path=public as $$
 insert into devices(secret,sub,tz) values(p_secret,p_sub,p_tz) on conflict(secret) do update set sub=excluded.sub,tz=excluded.tz,updated_at=now() $$;

create or replace function sync_reminders(p_secret text,p_items jsonb) returns void language plpgsql security definer set search_path=public as $$
declare v_tz text; lt timestamp;
begin
 select d.tz into v_tz from devices d where d.secret=p_secret;
 if v_tz is null then return; end if;
 lt := now() at time zone v_tz;
 delete from reminders where secret=p_secret;
 insert into reminders(secret,habit_id,title,at,days,last_sent)
 select p_secret,x->>'h',x->>'t',x->>'a',array(select jsonb_array_elements_text(x->'d')::int),
        case when (x->>'a')::time <= lt::time then lt::date end
 from jsonb_array_elements(p_items) x;
end $$;

create or replace function set_prefs(p_secret text,p_evening text,p_recap_dow int,p_recap_at text) returns void language sql security definer set search_path=public as $$
 update devices set evening_at=nullif(p_evening,''),recap_dow=p_recap_dow,recap_at=p_recap_at where secret=p_secret $$;

create or replace function set_state(p_secret text,p_date date,p_open text[],p_recap text) returns void language sql security definer set search_path=public as $$
 update devices set open_date=p_date,open_names=coalesce(p_open,'{}'),recap_body=p_recap where secret=p_secret $$;

grant execute on function register_device(text,jsonb,text), sync_reminders(text,jsonb), set_prefs(text,text,int,text), set_state(text,date,text[],text) to anon;

create or replace function fire_due() returns void language plpgsql security definer set search_path=public as $$
declare j jsonb := '[]'::jsonb; e jsonb; r jsonb;
begin
 -- 1. Habit reminders, 30 minute catch-up window
 with due as (
  select rm.id, d.sub, rm.title, rm.habit_id
  from reminders rm join devices d on d.secret=rm.secret
  where rm.days @> array[extract(dow from now() at time zone d.tz)::int]
    and (now() at time zone d.tz)::time >= rm.at::time
    and (now() at time zone d.tz)::time <  rm.at::time + interval '30 minutes'
    and rm.last_sent is distinct from (now() at time zone d.tz)::date
 ), mark as (
  update reminders rm set last_sent=(select (now() at time zone d.tz)::date from devices d where d.secret=rm.secret)
  where rm.id in (select id from due) returning rm.id
 )
 select coalesce(jsonb_agg(jsonb_build_object('sub',sub,'title',title,'body','Time for your '||title||'.','habit',habit_id)),'[]'::jsonb) into j from due;

 -- 2. Evening summary, only when habits are still open today
 with ev as (
  select d.secret, d.sub, d.open_names from devices d
  where d.evening_at is not null
    and d.open_date=(now() at time zone d.tz)::date
    and coalesce(array_length(d.open_names,1),0)>0
    and (now() at time zone d.tz)::time >= d.evening_at::time
    and (now() at time zone d.tz)::time <  d.evening_at::time + interval '30 minutes'
    and d.last_evening is distinct from (now() at time zone d.tz)::date
 ), mk as (
  update devices d set last_evening=(now() at time zone d.tz)::date where d.secret in (select secret from ev) returning 1
 )
 select coalesce(jsonb_agg(jsonb_build_object('sub',sub,'title','Telos','body','Still open today: '||array_to_string(open_names,', ')||'.','habit','evening')),'[]'::jsonb) into e from ev;
 j := j || e;

 -- 3. Weekly recap on the chosen day and time
 with rc as (
  select d.secret, d.sub, d.recap_body from devices d
  where d.recap_dow is not null and d.recap_body is not null
    and d.recap_dow=extract(dow from now() at time zone d.tz)::int
    and (now() at time zone d.tz)::time >= coalesce(d.recap_at,'09:00')::time
    and (now() at time zone d.tz)::time <  coalesce(d.recap_at,'09:00')::time + interval '30 minutes'
    and d.last_recap is distinct from (now() at time zone d.tz)::date
 ), mk2 as (
  update devices d set last_recap=(now() at time zone d.tz)::date where d.secret in (select secret from rc) returning 1
 )
 select coalesce(jsonb_agg(jsonb_build_object('sub',sub,'title','Your week','body',recap_body,'habit','recap')),'[]'::jsonb) into r from rc;
 j := j || r;

 if jsonb_array_length(j)>0 then
  perform net.http_post(url:='https://geqnzaiznxmuctlyjeag.supabase.co/functions/v1/send-push',
    headers:=jsonb_build_object('Content-Type','application/json','x-telos-secret','CHANGE_ME'),body:=j);
 end if;
end $$;

do $$ begin
 if exists(select 1 from cron.job where jobname='nexus-push') then perform cron.unschedule('nexus-push'); end if;
 if exists(select 1 from cron.job where jobname='telos-push') then perform cron.unschedule('telos-push'); end if;
end $$;
select cron.schedule('telos-push','* * * * *','select fire_due()');
