-- Migration 2: profiles and drivers tables (contract v2.0, Sections 6.1 and 6.2).

-- Sets updated_at to the current time whenever a row is updated.
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 6.1 profiles: one row per account. The id is the Supabase Auth user id.
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role role not null,                          -- source of the user_role token claim; server only
  name text not null default '',               -- empty until completeProfile
  phone text not null unique
    check (phone ~ '^\+[1-9][0-9]{7,14}$'),    -- E.164, for example +2519XXXXXXXX
  language text not null default 'am'
    check (language in ('am', 'en')),
  status user_status not null default 'ACTIVE',
  fcm_token text,
  active_ride_id uuid,                         -- foreign key added when rides exists
  active_sos_id uuid,                          -- foreign key added when sos_alerts exists
  emergency_contacts jsonb                     -- up to 2 entries { name, phone }
    check (
      emergency_contacts is null
      or (jsonb_typeof(emergency_contacts) = 'array'
          and jsonb_array_length(emergency_contacts) <= 2)
    ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep profiles.updated_at current on every update.
create trigger profiles_set_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- 6.2 drivers: one row per driver. Same id as the matching profiles row.
create table drivers (
  id uuid primary key references profiles (id) on delete cascade,
  approval driver_approval not null default 'PENDING',
  license_number text not null,
  plate text not null,
  model text not null,
  color text not null,
  photo_url text,
  availability driver_availability not null default 'OFFLINE',
  wants_online boolean not null default false,
  connected boolean not null default false,
  last_seen_at timestamptz,
  current_ride_id uuid,                        -- foreign key added with rides
  payment_lock_ride_id uuid,                   -- foreign key added with rides
  ready_reminder_sent_at timestamptz,
  last_ready_at timestamptz,
  rating_average numeric not null default 0,
  rating_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep drivers.updated_at current on every update.
create trigger drivers_set_updated_at
  before update on drivers
  for each row execute function set_updated_at();

-- Index for the admin overview (drivers by availability).
create index drivers_availability_idx on drivers (availability);

-- Lock both tables for apps until the access rules are written.
alter table profiles enable row level security;
alter table drivers enable row level security;