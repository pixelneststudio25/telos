-- Telos accounts and sync. Run once in the Supabase SQL Editor.
create table if not exists user_data(
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table user_data enable row level security;

drop policy if exists "own select" on user_data;
drop policy if exists "own insert" on user_data;
drop policy if exists "own update" on user_data;
create policy "own select" on user_data for select to authenticated using (auth.uid() = user_id);
create policy "own insert" on user_data for insert to authenticated with check (auth.uid() = user_id);
create policy "own update" on user_data for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update on user_data to authenticated;

create or replace function delete_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function delete_account() from public, anon;
grant execute on function delete_account() to authenticated;
