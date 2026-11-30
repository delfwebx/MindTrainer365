-- Mind Trainer 365 database (Supabase / Postgres).
-- Safe to run more than once. Run in the Supabase SQL editor.
--
-- Who can see what:
--   progress      : only you (your full game history)
--   profiles      : only you
--   member_stats  : you, plus people in your organisation (forest, leaderboards)
--   member_mood   : only you; admins get department averages of 5+ people via org_mood_by_department()
--   organisations : members read it; admins update name and logo; create/join/leave go through functions

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------- tables ----------

create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  logo text,
  join_code text not null unique,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  department text not null default 'other',
  role text not null default '',
  character text not null default 'pip',
  typing_games text not null default 'auto',
  org_id uuid references public.organisations(id) on delete set null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.member_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  org_id uuid references public.organisations(id) on delete set null,
  department text not null default 'other',
  display_name text not null default '',
  character text not null default 'pip',
  health text not null default 'thriving',
  tree_scale real not null default 0.3,
  trees int not null default 0,
  sessions int not null default 0,
  level int not null default 1,
  score_gain int not null default 0,
  completion int not null default 0,
  badges int not null default 0,
  certificates jsonb not null default '[]'::jsonb,
  last_played date,
  updated_at timestamptz not null default now()
);

create table if not exists public.member_mood (
  user_id uuid primary key references auth.users(id) on delete cascade,
  org_id uuid references public.organisations(id) on delete set null,
  department text not null default 'other',
  mood_avg real,
  updated_at timestamptz not null default now()
);

-- ---------- helpers ----------

create or replace function public.my_org() returns uuid
language sql stable security definer set search_path = public as $$
  select org_id from public.profiles where id = auth.uid()
$$;

create or replace function public.am_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- Organisation and admin status can only change through the functions below.
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('mt.allow_org_change', true), '') <> 'on' then
    if tg_op = 'INSERT' then
      new.org_id := null;
      new.is_admin := false;
    else
      new.org_id := old.org_id;
      new.is_admin := old.is_admin;
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists guard_profile on public.profiles;
create trigger guard_profile before insert or update on public.profiles
  for each row execute function public.guard_profile();

-- Stats rows always carry the organisation from the owner's profile, never one the client sends.
create or replace function public.stamp_org() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.org_id := (select org_id from public.profiles where id = new.user_id);
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists stamp_org on public.member_stats;
create trigger stamp_org before insert or update on public.member_stats
  for each row execute function public.stamp_org();
drop trigger if exists stamp_org on public.member_mood;
create trigger stamp_org before insert or update on public.member_mood
  for each row execute function public.stamp_org();

-- ---------- row level security ----------

alter table public.organisations enable row level security;
alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.member_stats enable row level security;
alter table public.member_mood enable row level security;

drop policy if exists org_read on public.organisations;
create policy org_read on public.organisations for select to authenticated using (id = public.my_org());
drop policy if exists org_admin_update on public.organisations;
create policy org_admin_update on public.organisations for update to authenticated
  using (id = public.my_org() and public.am_admin()) with check (id = public.my_org() and public.am_admin());

drop policy if exists profile_own on public.profiles;
create policy profile_own on public.profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists progress_own on public.progress;
create policy progress_own on public.progress for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists stats_read on public.member_stats;
create policy stats_read on public.member_stats for select to authenticated
  using (user_id = auth.uid() or (org_id is not null and org_id = public.my_org()));
drop policy if exists stats_write on public.member_stats;
create policy stats_write on public.member_stats for insert to authenticated with check (user_id = auth.uid());
drop policy if exists stats_update on public.member_stats;
create policy stats_update on public.member_stats for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists mood_own on public.member_mood;
create policy mood_own on public.member_mood for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- organisation functions ----------

create or replace function public.create_org(p_name text) returns public.organisations
language plpgsql security definer set search_path = public as $$
declare
  v_code text;
  v_org public.organisations;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if p_name is null or char_length(trim(p_name)) = 0 then raise exception 'Give your organisation a name'; end if;
  loop
    v_code := upper(substr(encode(extensions.gen_random_bytes(6), 'hex'), 1, 6));
    exit when not exists (select 1 from public.organisations where join_code = v_code);
  end loop;
  insert into public.organisations (name, join_code, created_by)
    values (trim(p_name), v_code, auth.uid()) returning * into v_org;
  perform set_config('mt.allow_org_change', 'on', true);
  update public.profiles set org_id = v_org.id, is_admin = true where id = auth.uid();
  update public.member_stats set org_id = v_org.id where user_id = auth.uid();
  update public.member_mood set org_id = v_org.id where user_id = auth.uid();
  return v_org;
end $$;

create or replace function public.join_org(p_code text) returns public.organisations
language plpgsql security definer set search_path = public as $$
declare
  v_org public.organisations;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  select * into v_org from public.organisations where join_code = upper(trim(p_code));
  if v_org.id is null then raise exception 'No organisation uses that code. Check it and try again.'; end if;
  perform set_config('mt.allow_org_change', 'on', true);
  update public.profiles set org_id = v_org.id, is_admin = (v_org.created_by = auth.uid()) where id = auth.uid();
  update public.member_stats set org_id = v_org.id where user_id = auth.uid();
  update public.member_mood set org_id = v_org.id where user_id = auth.uid();
  return v_org;
end $$;

create or replace function public.leave_org() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  perform set_config('mt.allow_org_change', 'on', true);
  update public.profiles set org_id = null, is_admin = false where id = auth.uid();
  update public.member_stats set org_id = null where user_id = auth.uid();
  update public.member_mood set org_id = null where user_id = auth.uid();
end $$;

create or replace function public.new_join_code() returns text
language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  if not public.am_admin() then raise exception 'Only organisation admins can do that'; end if;
  loop
    v_code := upper(substr(encode(extensions.gen_random_bytes(6), 'hex'), 1, 6));
    exit when not exists (select 1 from public.organisations where join_code = v_code);
  end loop;
  update public.organisations set join_code = v_code where id = public.my_org();
  return v_code;
end $$;

-- Department mood averages for admins, only for groups of 5 or more people.
create or replace function public.org_mood_by_department()
returns table (department text, members int, mood_avg real)
language sql stable security definer set search_path = public as $$
  select m.department, count(*)::int, avg(m.mood_avg)::real
  from public.member_mood m
  where public.am_admin() and m.org_id = public.my_org() and m.mood_avg is not null
  group by m.department
  having count(*) >= 5
$$;

revoke all on function public.create_org(text), public.join_org(text), public.leave_org(),
  public.new_join_code(), public.org_mood_by_department(), public.my_org(), public.am_admin() from public, anon;
grant execute on function public.create_org(text), public.join_org(text), public.leave_org(),
  public.new_join_code(), public.org_mood_by_department(), public.my_org(), public.am_admin() to authenticated;
