# Livelihood IDS for Voice of Needy Foundation: intent

Status: draft v1 for team review. Owner: Goalkeep team. Edit freely; every change is a pull request.

## Purpose

Replace spreadsheets with one system where VoN staff record candidates from mobilisation through registration, training, placement and follow-up, and see programme progress by financial year and centre. The first release focuses on field data entry: mobilisation and registration, used mostly on phones.

## Users

- Mobilisers (field staff, phone first), trainers, placement coordinators, administrators, and leadership (view only).
- Version 1 has no role-based access. Any signed-in user can see and edit all data. Roles are stored from day one so access rules can be added later without a data migration.

## Scope

In scope for the first release:
- App shell: left menu, sticky top bar with Financial year and Centre filters, language selector (English, Kannada) and profile menu, on one line.
- Sign-in with Supabase Auth (invite only, no self sign-up).
- Mobilisation page: candidate list and the Add candidate form (mobile first).
- Register candidate page: assign a candidate to a batch (searchable lookups).
- Database for all 13 operational tables plus dropdown_options, with fictional seed data.

Later releases, in this order: Create batch, Training (sessions and attendance), Employment readiness, Employers and placements, Follow-ups, dropdown_options admin page, Overview dashboard, role-based access.

Out of scope for now: Assessments (Phase 2), real beneficiary data, offline mode, role-based access control.

## Decisions already made

- Stack: Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui, Supabase (Postgres and Auth), Vercel, GitHub.
- Global filters are Financial year and Centre only. Project, Batch and Mobiliser are filters inside each table.
- Batch ID format: `YYYY-MM-<CENTRE CODE>-<nn>`, for example `2026-11-BLRN-01`, generated when a batch is created. Centre codes are to be confirmed (suggested: BLRN, HSG, MYS, HBL).
- Add candidate (mobilisation) and Register candidate (batch registration) are two separate forms.
- A batch's financial year is calculated from its start date.
- Long lists use searchable lookups, not dropdowns. Edit-profile accordion is removed; gender, disability, district reach and education show as a 2x2 band.
- Assessment menu item shows a "Coming soon" tag.
- Staff are the Supabase users. Roles come from a profiles table (see open questions).
- The database has row-level security switched on from the start, with one rule: any signed-in user can read and write everything. Anonymous visitors get nothing.

## Constraints

- Fictional data only until VoN signs off go-live and the access rules are defined.
- Personal data includes disability, family income and identity details. Treat all of it as sensitive: never log it, never paste it into prompts, never commit it.
- Mobile first: usable at 360 px wide, touch targets at least 44 px, forms in one column.
- No production Supabase connection from AI tools.

## Definition of done (every slice)

Builds with no errors; lint, type check and tests pass; works at phone width and desktop width; checked against the mockup; reviewed by a team member who can explain the change; the pull request notes any assumption made.

## Open questions: data model changes needed

Codex must not guess these. Until answered, use the suggested default and mark it in the pull request.

### A. Users and roles

| # | Change | Why | Suggested default |
|---|---|---|---|
| A1 | Add a `profiles` table: id (primary key, references auth.users), full_name, role, centre_id (nullable), is_active, created_at. A trigger creates a row when a user is invited. | Supabase's built-in auth.users has no business role column and is not readable through the app's API. | Create it. Role stored here for now. |
| A2 | Role values: Administrator, Mobilizer, Trainer, Placement Coordinator, plus Leadership (view only). | The mockup shows "Viewing as Leadership"; the model lists four roles. | Add Leadership as a fifth value. Keep roles as a fixed list in code, not in dropdown_options, because security will depend on them. |
| A3 | Point every staff column (mobilizer_user_id, registered_by_user_id, employment_readiness_coordinator_user_id, and any trainer or placement user columns) at profiles.id instead of auth.users.id. | Lets the app join names to records. | Do it. |
| A4 | Can a user work at more than one centre? | Decides whether centre_id on profiles is enough or a user_centres table is needed. | One centre per user, nullable for administrators and leadership. |
| A5 | Programme manager approval on registration (appears in the mockup form). | Not a role in the model. | Ask VoN whether it is a real step. If yes, add approval status and approved_by to registrations. |

### B. Centres, candidates, batches, financial year

| # | Change | Why | Suggested default |
|---|---|---|---|
| B1 | Add `target_centre_id` (foreign key to centres) on candidates, required in Add candidate. | Candidates reach a centre only through registrations, so mobilisation counts cannot be filtered by centre. | Add it. |
| B2 | Add `centre_code` (unique, short text) to centres. | Needed for batch IDs. | Add; VoN confirms codes. |
| B3 | Batch ID generation: next number per year, month and centre, created by a database function when the batch is saved. | Prevents duplicates and manual typing. | Function with a counter per (year-month, centre). |
| B4 | Add `financial_year` to training_batches as a calculated column from start_date (April to March, for example FY 2026-27). | Decision made. | Confirm April to March. |
| B5 | Financial year for candidates (they have no batch yet). | Global filter must apply to mobilisation. | Use the same function on mobilization_start_date, falling back to target_mobilization_month. |
| B6 | Confirm training_batches has centre_id, project_id, start_date and end_date. | Filters and batch IDs depend on them. | Add any that are missing. |
| B7 | ID formats for candidate_id and registration_id. | Staff quote these IDs on calls. | Readable IDs such as C-000123 and R-000123 from sequences; internal UUID unnecessary. |
| B8 | One registration per candidate per batch. Attempt number rule. | Prevents duplicate registrations. | Unique (candidate_id, batch_id); attempt_number counts the candidate's earlier registrations. |
| B9 | Duplicate candidates: unique or flagged mobile_number? | The mockup shows a "Possible duplicate" flag. | Not unique (families share phones); a duplicate check on name plus date of birth plus mobile shows a warning. |

### C. Fields in the mockup that the model does not have

Decide for each: add to the model, or remove from the mockup.

| # | Fields | Suggested default |
|---|---|---|
| C1 | Mobilisation: contact date, next follow-up date, documents status, possible duplicate flag. The model has three follow-up response columns only. | Replace the three columns with a `mobilisation_followups` table (candidate_id, followup_date, response, by_user, next_followup_date). Keep documents status. |
| C2 | Register candidate form: UDID, Aadhaar last four digits, guardian contact, alternate guardian, emergency contact, medications, allergies, residential facility, accommodation needs, consent and declaration. | Decide with VoN which are essential. Medications, allergies, UDID and Aadhaar digits are sensitive: get data-protection advice before collecting. Consent: add consent_given and consent_date. |
| C3 | Employment readiness: preferred roles, preferred location, relocation willingness, travel needs, accessibility needs. The model has three yes/no fields. The "Preferred roles" chart has no source. | Add a candidate_preferences table, or drop the chart. |
| C4 | Mobiliser monthly targets (section 2.5). | Add `mobiliser_targets` (user_id, month, target_count). |
| C5 | Add employer form has 4 fields; the model has 12 columns. | Stick to the model|

### D. Dropdowns and language

| # | Change | Suggested default |
|---|---|---|
| D1 | Education, district and dropout reason are free text in the model but dropdowns in the mockup. | Education level and dropout reason become dropdown_options categories. District becomes its own `districts` table (state, district) because the list is long. |
| D2 | Kannada labels: dropdown_options has one label column. | Add display_label_kn (nullable). |
| D3 | Searchable lookups with 380+ candidates need server-side search. | Index the search columns (name, mobile, candidate_id). No data model change. |

### E. Housekeeping

| # | Change | Suggested default |
|---|---|---|
| E1 | Audit columns: updated_at, created_by_user_id, updated_by_user_id on every operational table (model has created_at only). | Add. |
| E2 | Deleting records: soft delete (is_active) instead of removing rows. | Add is_active to candidates, employers and batches. |
| E3 | Summary tables or views for the Overview page (by financial year, centre and month) for speed. | Not now. Build with normal queries first; add when slow. |
| E4 | Supabase security advisors flag tables without row-level security. | Every table gets RLS and the one signed-in-users policy in its migration. |

## Slice order

1. Slice 1 (first session): app shell, sign-in, schema and seed, Mobilisation list.
2. Slice 2: Add candidate form and edit mobilisation.
3. Slice 3: Register candidate (needs seeded batches).
4. Later slices as listed under Scope.
