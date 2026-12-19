-- Run once in Supabase → SQL Editor. All access goes through the server (service role); RLS blocks everyone else.
create extension if not exists pgcrypto;
create table if not exists admins(id uuid primary key default gen_random_uuid(),username text unique not null,password_hash text not null,failed_attempts int not null default 0,locked_until timestamptz,created_at timestamptz not null default now());
create table if not exists settings(key text primary key,value jsonb not null default '{}');
create table if not exists classes(id uuid primary key default gen_random_uuid(),code text unique not null,school text not null default '',teacher text not null default '',level int not null default 0,active boolean not null default true,created_at timestamptz not null default now());
create table if not exists players(id uuid primary key default gen_random_uuid(),nickname text not null,school text not null default '',class_code text,xp int not null default 0,banned boolean not null default false,created_at timestamptz not null default now());
create index if not exists players_xp on players(xp desc);
create table if not exists questions(id uuid primary key default gen_random_uuid(),world text not null,level int not null default 0,question text not null,answer text not null,active boolean not null default true,created_at timestamptz not null default now());
alter table admins enable row level security;alter table settings enable row level security;alter table classes enable row level security;alter table players enable row level security;alter table questions enable row level security;
create or replace function add_xp(pid uuid,d int) returns int language sql as $$ update players set xp=xp+d where id=pid and not banned returning xp $$;
create or replace function setup_first_admin(u text,h text) returns boolean language plpgsql as $$ begin perform pg_advisory_xact_lock(42); if exists(select 1 from admins) then return false; end if; insert into admins(username,password_hash) values(u,h); return true; end $$;
revoke all on function add_xp(uuid,int) from public,anon,authenticated;revoke all on function setup_first_admin(text,text) from public,anon,authenticated;
grant execute on function add_xp(uuid,int) to service_role;grant execute on function setup_first_admin(text,text) to service_role;
