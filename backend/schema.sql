-- Creators.app schema (PostgreSQL / Supabase). Safe to run more than once.
create table if not exists app_users (
  id            text primary key,
  email         text unique,
  password_hash text,
  first_name    text not null default '',
  last_name     text not null default '',
  username      text unique,
  avatar        text,
  theme         jsonb not null default '{"color":"purple","font":"geist"}',
  created_at    timestamptz not null default now()
);

-- One workspace per creator. The shared demo account gets a fresh one on every sign-in,
-- so two reviewers never see each other's clicks.
create table if not exists app_workspaces (
  id             text primary key,
  user_id        text not null references app_users(id) on delete cascade,
  bookings_ready boolean not null default false,
  availability   jsonb not null,
  created_at     timestamptz not null default now()
);

create table if not exists app_bookings (
  id             text not null,
  workspace_id   text not null references app_workspaces(id) on delete cascade,
  starts_at      timestamptz not null,
  status         text not null check (status in ('requested','upcoming','declined','cancelled','completed')),
  data           jsonb not null,
  primary key (workspace_id, id)
);

create table if not exists app_otps (
  phone      text primary key,
  code_hash  text not null,
  attempts   int not null default 0,
  expires_at timestamptz not null
);

-- Supabase exposes tables through its public API. Row level security with no policies
-- closes that door; the app itself connects as the table owner, which is not affected.
alter table app_users      enable row level security;
alter table app_workspaces enable row level security;
alter table app_bookings   enable row level security;
alter table app_otps       enable row level security;
