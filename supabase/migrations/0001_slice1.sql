-- Slice 1, DEVELOPMENT / FICTIONAL DATA ONLY. Review before executing.
-- The checked-in intent has no section M. See docs/data-model/slice1.md
-- for the approved eight-table split and the defaults used here.
begin;
set local standard_conforming_strings = on;

create sequence public.slice1_candidate_code_seq;
create sequence public.slice1_registration_id_seq;

create function public.next_candidate_code() returns text
language plpgsql volatile security invoker set search_path = '' as $$
declare
  number bigint := nextval('public.slice1_candidate_code_seq');
begin
  return 'C-' || lpad(number::text, greatest(6, length(number::text)), '0');
end;
$$;

create function public.next_registration_id() returns text
language plpgsql volatile security invoker set search_path = '' as $$
declare
  number bigint := nextval('public.slice1_registration_id_seq');
begin
  return 'R-' || lpad(number::text, greatest(6, length(number::text)), '0');
end;
$$;

create function public.slice1_financial_year(value date) returns text
language sql immutable strict parallel safe set search_path = '' as $$
  select (extract(year from value)::integer - case when extract(month from value) < 4 then 1 else 0 end)::text
    || '–' || right((extract(year from value)::integer + case when extract(month from value) < 4 then 0 else 1 end)::text, 2);
$$;

create table public.centres (
  centre_id text primary key check (btrim(centre_id) <> ''),
  centre_name text not null unique check (btrim(centre_name) <> ''),
  centre_code text not null unique check (centre_code ~ '^[A-Z0-9]{2,8}$'),
  location text,
  primary_trainer_user_id uuid references auth.users(id),
  co_trainer_user_id uuid references auth.users(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by_user_id uuid references auth.users(id) default auth.uid(),
  updated_by_user_id uuid references auth.users(id) default auth.uid(),
  revision bigint not null default 0 check (revision >= 0)
);

create table public.projects (
  project_id text primary key check (btrim(project_id) <> ''),
  project_name text not null unique check (btrim(project_name) <> ''),
  donor_name text,
  start_date date,
  end_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by_user_id uuid references auth.users(id) default auth.uid(),
  updated_by_user_id uuid references auth.users(id) default auth.uid(),
  revision bigint not null default 0 check (revision >= 0),
  check (end_date >= start_date)
);

create table public.training_batches (
  batch_id text primary key check (btrim(batch_id) <> ''),
  legacy_batch_id text unique,
  centre_id text not null references public.centres(centre_id),
  project_id text not null references public.projects(project_id),
  trainer_user_id uuid references auth.users(id),
  start_date date not null,
  end_date date not null,
  actual_start_date date,
  actual_end_date date,
  financial_year text generated always as (public.slice1_financial_year(start_date)) stored,
  planned_intake integer not null check (planned_intake >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by_user_id uuid references auth.users(id) default auth.uid(),
  updated_by_user_id uuid references auth.users(id) default auth.uid(),
  revision bigint not null default 0 check (revision >= 0),
  check (end_date >= start_date),
  check (actual_end_date >= actual_start_date)
);

create table public.candidates (
  candidate_id text primary key default public.next_candidate_code() check (btrim(candidate_id) <> ''),
  mobilisation_id text not null unique check (btrim(mobilisation_id) <> ''),
  legacy_key text unique,
  participant_id text,
  legacy_candidate_code text,
  previous_registration_id text,
  full_name text not null check (btrim(full_name) <> ''),
  mobile_number text,
  date_of_birth date,
  gender text,
  disability_type text,
  disability_percentage numeric check (disability_percentage between 0 and 100),
  education text,
  district text,
  state text,
  pin_code text,
  email text,
  address text,
  guardian_name text,
  family_income numeric check (family_income >= 0),
  mobilization_start_date date not null,
  mobilization_end_date date,
  target_mobilization_month date,
  financial_year text generated always as (
    public.slice1_financial_year(coalesce(mobilization_start_date, target_mobilization_month))
  ) stored,
  target_centre_id text references public.centres(centre_id),
  mobilizer_user_id uuid references auth.users(id),
  legacy_mobilizer_name text,
  registration_source text,
  contact_outcome text,
  response text not null default 'Pending' check (response in ('Interested', 'Declined', 'Unreachable', 'Pending')),
  eligibility text not null default 'Pending' check (eligibility in ('Eligible', 'Ineligible', 'Pending')),
  outcome text not null default 'Pending' check (outcome in ('Registered', 'Enrolled', 'Did not join', 'Pending')),
  nonjoin_reason text,
  next_contact_date date,
  documents_verified_date date,
  verification_status text not null default 'Partially verified' check (verification_status in ('Verified', 'Partially verified', 'Missing data')),
  possible_duplicate boolean not null default false,
  duplicate_review_note text,
  -- Original allocation evidence for the seed's unresolved legacy records.
  -- This is provenance, not a fabricated enrollment or a substitute FK.
  legacy_allocation jsonb check (legacy_allocation is null or jsonb_typeof(legacy_allocation) = 'object'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by_user_id uuid references auth.users(id) default auth.uid(),
  updated_by_user_id uuid references auth.users(id) default auth.uid(),
  revision bigint not null default 0 check (revision >= 0),
  check (mobilization_end_date >= mobilization_start_date),
  check (target_mobilization_month is null or extract(day from target_mobilization_month) = 1)
);

create table public.candidate_registrations (
  registration_id text primary key default public.next_registration_id() check (btrim(registration_id) <> ''),
  candidate_id text not null references public.candidates(candidate_id),
  legacy_registration_id text unique,
  registration_date date not null,
  registration_status text not null default 'registered' check (registration_status in ('registered', 'completed', 'discontinued', 'dropout')),
  registered_by_user_id uuid references auth.users(id),
  employment_readiness_coordinator_user_id uuid references auth.users(id),
  full_name text not null check (btrim(full_name) <> ''),
  mobile_number text,
  date_of_birth date,
  gender text,
  disability_type text,
  disability_percentage numeric check (disability_percentage between 0 and 100),
  education text,
  district text,
  udid text,
  aadhaar_last4 text check (aadhaar_last4 ~ '^[0-9]{4}$'),
  email text,
  address text,
  guardian_name text,
  guardian_contact text,
  alternate_contact text,
  emergency_contact text,
  medications text,
  allergies text,
  residential_facility_required boolean,
  accommodation_needs text,
  media_consent boolean,
  consent_given boolean,
  consent_date date,
  rules_acknowledged boolean,
  declaration_accepted boolean,
  manager_approval text check (manager_approval in ('Approved', 'Pending')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by_user_id uuid references auth.users(id) default auth.uid(),
  updated_by_user_id uuid references auth.users(id) default auth.uid(),
  revision bigint not null default 0 check (revision >= 0),
  unique (registration_id, candidate_id)
);

create table public.mobilisation_followups (
  followup_id text primary key default gen_random_uuid()::text,
  candidate_id text not null references public.candidates(candidate_id),
  followup_date date not null,
  response text,
  next_followup_date date,
  note text,
  by_user uuid references auth.users(id),
  source_event_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by_user_id uuid references auth.users(id) default auth.uid(),
  updated_by_user_id uuid references auth.users(id) default auth.uid(),
  revision bigint not null default 0 check (revision >= 0),
  check (next_followup_date >= followup_date),
  check (response is null or btrim(response) <> '')
);

create table public.enrollments (
  enrollment_id text primary key default gen_random_uuid()::text,
  candidate_id text not null references public.candidates(candidate_id),
  registration_id text not null,
  batch_id text not null references public.training_batches(batch_id),
  candidate_code text unique,
  enrollment_date date not null,
  attempt_number integer not null check (attempt_number > 0),
  enrollment_status text not null default 'active' check (enrollment_status in ('active', 'completed', 'dropout', 'discontinued')),
  completion_date date,
  dropout_date date,
  dropout_reason text,
  reentry_date date,
  registered_by_user_id uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by_user_id uuid references auth.users(id) default auth.uid(),
  updated_by_user_id uuid references auth.users(id) default auth.uid(),
  revision bigint not null default 0 check (revision >= 0),
  foreign key (registration_id, candidate_id) references public.candidate_registrations(registration_id, candidate_id),
  unique (candidate_id, batch_id),
  unique (candidate_id, attempt_number),
  check (completion_date >= enrollment_date),
  check (dropout_date >= enrollment_date),
  check (reentry_date >= dropout_date)
);

create table public.dropdown_options (
  option_id uuid primary key default gen_random_uuid(),
  category text not null check (btrim(category) <> ''),
  option_value text not null check (btrim(option_value) <> ''),
  display_label text not null,
  display_label_kn text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by_user_id uuid references auth.users(id) default auth.uid(),
  updated_by_user_id uuid references auth.users(id) default auth.uid(),
  revision bigint not null default 0 check (revision >= 0),
  unique (category, option_value)
);

create unique index candidate_one_current_registration on public.candidate_registrations(candidate_id) where registration_status = 'registered';
create unique index candidate_one_active_enrollment on public.enrollments(candidate_id) where enrollment_status = 'active';
create index candidates_name_search on public.candidates(lower(full_name) text_pattern_ops);
create index candidates_mobile_search on public.candidates(mobile_number);
create index candidates_mobilisation_search on public.candidates(lower(mobilisation_id) text_pattern_ops);
create index candidates_assigned_date on public.candidates(mobilization_start_date);
create index candidates_mobilizer on public.candidates(mobilizer_user_id);
create index candidates_target_centre on public.candidates(target_centre_id);
create index batches_centre on public.training_batches(centre_id);
create index batches_project on public.training_batches(project_id);
create index enrollments_registration on public.enrollments(registration_id);
create index enrollments_batch on public.enrollments(batch_id);
create index followups_candidate_date on public.mobilisation_followups(candidate_id, followup_date desc);
create index dropdown_active_order on public.dropdown_options(category, is_active, display_order);

-- Call from the INSERT trigger: the lock stays held until that insert commits.
-- Calling this for a preview does not reserve an identifier by itself.
create function public.next_batch_id(centre text, starts date) returns text
language plpgsql volatile security invoker set search_path = '' as $$
declare
  code text;
  prefix text;
  number bigint;
begin
  if starts is null then raise exception 'Choose a batch start date.'; end if;
  select centre_code into code from public.centres where centre_id = centre and is_active;
  if code is null then raise exception 'Choose an active centre.'; end if;
  prefix := to_char(starts, 'YYYY-MM') || '-' || code || '-';
  perform pg_advisory_xact_lock(hashtextextended('slice1-batch:' || prefix, 0));
  select coalesce(max(substring(batch_id from '([0-9]+)$')::bigint), 0) + 1 into number
    from public.training_batches
    where centre_id = centre and batch_id ~ ('^' || prefix || '[0-9]+$');
  return prefix || lpad(number::text, greatest(2, length(number::text)), '0');
end;
$$;

create function public.slice1_batch_identifier() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.batch_id is null then new.batch_id := public.next_batch_id(new.centre_id, new.start_date); end if;
  return new;
end;
$$;
create trigger batch_identifier before insert on public.training_batches
for each row execute function public.slice1_batch_identifier();

create function public.slice1_mobilisation_identifier() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.mobilisation_id is null then new.mobilisation_id := new.candidate_id; end if;
  return new;
end;
$$;
create trigger mobilisation_identifier before insert on public.candidates
for each row execute function public.slice1_mobilisation_identifier();

create function public.slice1_audit_stamp() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.created_at := old.created_at;
    new.created_by_user_id := old.created_by_user_id;
    new.updated_at := now();
    new.updated_by_user_id := auth.uid();
    new.revision := old.revision + 1;
  elsif auth.uid() is not null then
    new.created_at := now();
    new.updated_at := new.created_at;
    new.created_by_user_id := auth.uid();
    new.updated_by_user_id := auth.uid();
    new.revision := 0;
  end if;
  return new;
end;
$$;

-- Exactly one policy per table. All signed-in users have the same access in
-- this fictional development slice. Role-specific authorization is later work.
do $$
declare
  table_name text;
begin
  foreach table_name in array array['centres', 'projects', 'training_batches', 'candidates',
    'candidate_registrations', 'mobilisation_followups', 'enrollments', 'dropdown_options']
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on table public.%I from public, anon, authenticated', table_name);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', table_name);
    execute format('create policy signed_in_read_write on public.%I for all to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null)', table_name);
    execute format('create trigger audit_stamp before insert or update on public.%I for each row execute function public.slice1_audit_stamp()', table_name);
  end loop;
end;
$$;

create function public.staff_directory()
returns table (id uuid, full_name text, role text, is_active boolean)
language sql stable security definer set search_path = '' as $$
  select u.id,
    coalesce(nullif(u.raw_user_meta_data ->> 'full_name', ''), 'Staff member'),
    case when u.raw_app_meta_data ->> 'role' in
      ('Administrator', 'Mobilizer', 'Trainer', 'Placement Coordinator', 'Leadership')
      then u.raw_app_meta_data ->> 'role' else null end,
    coalesce(u.raw_app_meta_data ->> 'is_active', 'true') <> 'false'
      and (u.banned_until is null or u.banned_until <= now())
  from auth.users u
  where (select auth.uid()) is not null and (select auth.role()) = 'authenticated';
$$;
comment on function public.staff_directory() is
  'REVIEW REQUIRED before real-data use: SECURITY DEFINER reads auth.users for the directory. Every signed-in user can see names, administrator-managed roles and active status across the project. Review this exposure and the metadata ownership. It returns no email, token, password or other auth fields. Roles here are display metadata, not authorization rules.';

revoke all on function public.staff_directory() from public, anon, authenticated;
grant execute on function public.staff_directory() to authenticated;
revoke all on function public.next_candidate_code() from public, anon, authenticated;
revoke all on function public.next_registration_id() from public, anon, authenticated;
revoke all on function public.next_batch_id(text, date) from public, anon, authenticated;
revoke all on function public.slice1_financial_year(date) from public, anon, authenticated;
revoke all on function public.slice1_audit_stamp() from public, anon, authenticated;
revoke all on function public.slice1_batch_identifier() from public, anon, authenticated;
revoke all on function public.slice1_mobilisation_identifier() from public, anon, authenticated;
grant execute on function public.next_candidate_code(), public.next_registration_id(), public.next_batch_id(text, date), public.slice1_financial_year(date) to authenticated;
revoke all on sequence public.slice1_candidate_code_seq, public.slice1_registration_id_seq from public, anon, authenticated;
grant usage on sequence public.slice1_candidate_code_seq, public.slice1_registration_id_seq to authenticated;
grant usage on schema public to authenticated;

-- BEGIN GENERATED DROPDOWNS. Reproduced from src/data.ts by scripts/export-seed.ts.
insert into public.dropdown_options (category, option_value, display_label, display_order) values
  ('gender', 'Woman', 'Woman', 0),
  ('gender', 'Man', 'Man', 1),
  ('gender', 'Non-binary', 'Non-binary', 2),
  ('gender', 'Prefer not to say', 'Prefer not to say', 3),
  ('disability_type', 'Locomotor', 'Locomotor', 0),
  ('disability_type', 'Deaf or hard of hearing', 'Deaf or hard of hearing', 1),
  ('disability_type', 'Low vision', 'Low vision', 2),
  ('disability_type', 'Intellectual', 'Intellectual', 3),
  ('disability_type', 'Multiple disabilities', 'Multiple disabilities', 4),
  ('disability_type', 'Missing data', 'Missing data', 5),
  ('education', 'Secondary', 'Secondary', 0),
  ('education', 'Higher secondary', 'Higher secondary', 1),
  ('education', 'Diploma', 'Diploma', 2),
  ('education', 'Graduate', 'Graduate', 3),
  ('education', 'Missing data', 'Missing data', 4),
  ('district', 'Bengaluru Urban', 'Bengaluru Urban', 0),
  ('district', 'Bengaluru Rural', 'Bengaluru Rural', 1),
  ('district', 'Mysuru', 'Mysuru', 2),
  ('district', 'Dharwad', 'Dharwad', 3),
  ('district', 'Mandya', 'Mandya', 4),
  ('district', 'Tumakuru', 'Tumakuru', 5),
  ('registration_source', 'Government job fair', 'Government job fair', 0),
  ('registration_source', 'Community visit', 'Community visit', 1),
  ('registration_source', 'Telecalling', 'Telecalling', 2),
  ('registration_source', 'Social media', 'Social media', 3),
  ('registration_source', 'Alumni referral', 'Alumni referral', 4),
  ('registration_source', 'School or college', 'School or college', 5),
  ('registration_source', 'Panchayat visit', 'Panchayat visit', 6),
  ('registration_source', 'MRW/VRW referral', 'MRW/VRW referral', 7),
  ('registration_source', 'Community event', 'Community event', 8),
  ('registration_source', 'Walk-in', 'Walk-in', 9),
  ('contact_outcome', 'Interested – registration visit planned', 'Interested – registration visit planned', 0),
  ('contact_outcome', 'Interested – needs follow-up', 'Interested – needs follow-up', 1),
  ('contact_outcome', 'Waiting list', 'Waiting list', 2),
  ('contact_outcome', 'Not interested', 'Not interested', 3),
  ('contact_outcome', 'Already contacted', 'Already contacted', 4),
  ('contact_outcome', 'Call back later', 'Call back later', 5),
  ('contact_outcome', 'No response', 'No response', 6),
  ('contact_outcome', 'Busy', 'Busy', 7),
  ('contact_outcome', 'Switched off', 'Switched off', 8),
  ('contact_outcome', 'Out of service', 'Out of service', 9),
  ('contact_outcome', 'Wrong number', 'Wrong number', 10),
  ('contact_outcome', 'Ineligible – age', 'Ineligible – age', 11),
  ('contact_outcome', 'Ineligible – education', 'Ineligible – education', 12),
  ('contact_outcome', 'Working / unavailable', 'Working / unavailable', 13),
  ('verification_status', 'Verified', 'Verified', 0),
  ('verification_status', 'Partially verified', 'Partially verified', 1),
  ('verification_status', 'Missing data', 'Missing data', 2),
  ('nonjoin_reason', 'Travel barriers', 'Travel barriers', 0),
  ('nonjoin_reason', 'Training schedule', 'Training schedule', 1),
  ('nonjoin_reason', 'Accommodation needs', 'Accommodation needs', 2),
  ('nonjoin_reason', 'Family commitments', 'Family commitments', 3),
  ('nonjoin_reason', 'Chose another opportunity', 'Chose another opportunity', 4),
  ('dropout_reason', 'Health or access barrier', 'Health or access barrier', 0),
  ('dropout_reason', 'Travel constraints', 'Travel constraints', 1),
  ('dropout_reason', 'Family commitments', 'Family commitments', 2),
  ('dropout_reason', 'Employment opportunity', 'Employment opportunity', 3)
on conflict (category, option_value) do nothing;
-- END GENERATED DROPDOWNS.

commit;
