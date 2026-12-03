-- Telos push backend. Paste into Supabase SQL Editor and run once.
-- Replace CHANGE_ME below with the same random string you set as CRON_SECRET.
create extension if not exists pg_cron;
create extension if not exists pg_net;
create table if not exists devices(secret text primary key, sub jsonb not null, tz text not null default 'UTC', updated_at timestamptz default now());
create table if not exists reminders(id bigserial primary key, secret text references devices(secret) on delete cascade, habit_id text, title text, at text, days int[], last_sent date);
alter table devices enable row level security;
alter table reminders enable row level security;
create or replace function register_device(p_secret text,p_sub jsonb,p_tz text) returns void language sql security definer set search_path=public as $$
 insert into devices(secret,sub,tz) values(p_secret,p_sub,p_tz) on conflict(secret) do update set sub=excluded.sub,tz=excluded.tz,updated_at=now() $$;
create or replace function sync_reminders(p_secret text,p_items jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
 if not exists(select 1 from devices where secret=p_secret) then return; end if;
 delete from reminders where secret=p_secret;
 insert into reminders(secret,habit_id,title,at,days)
 select p_secret,x->>'h',x->>'t',x->>'a',array(select jsonb_array_elements_text(x->'d')::int) from jsonb_array_elements(p_items) x;
end $$;
grant execute on function register_device(text,jsonb,text), sync_reminders(text,jsonb) to anon;
create or replace function fire_due() returns void language plpgsql security definer set search_path=public as $$
declare j jsonb;
begin
 select coalesce(jsonb_agg(jsonb_build_object('sub',d.sub,'title',r.title,'habit',r.habit_id)),'[]'::jsonb) into j
 from reminders r join devices d on d.secret=r.secret
 where r.at=to_char(now() at time zone d.tz,'HH24:MI') and extract(dow from now() at time zone d.tz)::int=any(r.days) and r.last_sent is distinct from (now() at time zone d.tz)::date;
 if jsonb_array_length(j)>0 then
  update reminders r set last_sent=(now() at time zone d.tz)::date from devices d
  where d.secret=r.secret and r.at=to_char(now() at time zone d.tz,'HH24:MI') and extract(dow from now() at time zone d.tz)::int=any(r.days);
  perform net.http_post(url:='https://geqnzaiznxmuctlyjeag.supabase.co/functions/v1/send-push',headers:=jsonb_build_object('Content-Type','application/json','x-telos-secret','CHANGE_ME'),body:=j);
 end if;
end $$;
select cron.schedule('nexus-push','* * * * *','select fire_due()');
