-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Create Campuses Table
create table public.campuses (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  city text not null,
  map_url text,
  exit_schedules jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Profiles Table (Linked to Auth.Users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  phone_number text not null,
  campus_id uuid references public.campuses on delete set null,
  student_card_url text,
  status text default 'pending' check (status in ('pending', 'verified', 'suspended')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create Emergency Contacts Table
create table public.emergency_contacts (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references public.profiles on delete cascade not null,
  contact_name text not null,
  contact_phone text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Create Safety Alerts Table (Danger zones)
create table public.safety_alerts (
  id uuid default gen_random_uuid() primary key,
  reporter_id uuid references public.profiles on delete cascade not null,
  latitude double precision not null,
  longitude double precision not null,
  type text check (type in ('harassment', 'lighting', 'animal', 'suspicious', 'other')),
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  expires_at timestamp with time zone default (timezone('utc'::text, now()) + interval '5 hours') not null
);

-- 5. Create Trips Table (Co-piétonnage)
create table public.trips (
  id uuid default gen_random_uuid() primary key,
  creator_id uuid references public.profiles on delete cascade not null,
  campus_id uuid references public.campuses on delete cascade not null,
  departure_time timestamp with time zone not null,
  route_description text not null,
  max_participants integer default 4 check (max_participants > 0),
  status text default 'scheduled' check (status in ('scheduled', 'active', 'completed', 'cancelled')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Create Trip Members Table
create table public.trip_members (
  trip_id uuid references public.trips on delete cascade not null,
  student_id uuid references public.profiles on delete cascade not null,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (trip_id, student_id)
);

-- 7. Enable Row Level Security (RLS) on all tables
alter table public.campuses enable row level security;
alter table public.profiles enable row level security;
alter table public.emergency_contacts enable row level security;
alter table public.safety_alerts enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;

-- 8. Create RLS Policies

-- Campuses: Any logged-in student can view campuses
create policy "Authenticated users can view campuses" 
  on public.campuses for select 
  to authenticated 
  using (true);

-- Profiles: Users can view their own profiles, verified users can view other profiles
create policy "Users can view own profile" 
  on public.profiles for select 
  to authenticated 
  using (auth.uid() = id);

create policy "Verified users can view all profiles" 
  on public.profiles for select 
  to authenticated 
  using (
    exists (
      select 1 from public.profiles where id = auth.uid() and status = 'verified'
    )
  );

create policy "Users can update own profile" 
  on public.profiles for update 
  to authenticated 
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Emergency Contacts: Students manage their own contacts
create policy "Students can manage own emergency contacts" 
  on public.emergency_contacts for all 
  to authenticated 
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- Safety Alerts: Verified students can view and report alerts
create policy "Verified students can view safety alerts" 
  on public.safety_alerts for select 
  to authenticated 
  using (
    exists (
      select 1 from public.profiles where id = auth.uid() and status = 'verified'
    )
  );

create policy "Verified students can report safety alerts" 
  on public.safety_alerts for insert 
  to authenticated 
  with check (
    auth.uid() = reporter_id and 
    exists (
      select 1 from public.profiles where id = auth.uid() and status = 'verified'
    )
  );

create policy "Students can delete own alerts" 
  on public.safety_alerts for delete 
  to authenticated 
  using (auth.uid() = reporter_id);

-- Trips: Verified students can manage and view trips
create policy "Verified students can view trips" 
  on public.trips for select 
  to authenticated 
  using (
    exists (
      select 1 from public.profiles where id = auth.uid() and status = 'verified'
    )
  );

create policy "Verified students can create trips" 
  on public.trips for insert 
  to authenticated 
  with check (
    auth.uid() = creator_id and 
    exists (
      select 1 from public.profiles where id = auth.uid() and status = 'verified'
    )
  );

create policy "Creators can update own trips" 
  on public.trips for update 
  to authenticated 
  using (auth.uid() = creator_id)
  with check (auth.uid() = creator_id);

-- Trip Members: Verified students can join/leave trips
create policy "Verified students can view trip members" 
  on public.trip_members for select 
  to authenticated 
  using (
    exists (
      select 1 from public.profiles where id = auth.uid() and status = 'verified'
    )
  );

create policy "Verified students can join trips" 
  on public.trip_members for insert 
  to authenticated 
  with check (
    auth.uid() = student_id and 
    exists (
      select 1 from public.profiles where id = auth.uid() and status = 'verified'
    )
  );

create policy "Students can leave trips" 
  on public.trip_members for delete 
  to authenticated 
  using (auth.uid() = student_id);

-- 9. Automatic Profile Creation Trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, phone_number, status)
  values (
    new.id, 
    coalesce(new.raw_user_meta_data->>'full_name', 'Student'), 
    coalesce(new.raw_user_meta_data->>'phone_number', ''),
    'pending'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
