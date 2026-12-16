# Voice of Needy Integrated Data System

## Data Model Review Guide

**Review status:** Updated after senior and Praveena call review — 16 December 2026  
**Editable master diagram:** [Google Drive — 01_VoN_Complete_Data_Model.drawio](https://drive.google.com/file/d/1mcsR1orR3E8hCFJ-W36eSEWbwfhbUXsG/view?usp=sharing)  
**Project folder:** [Voice of Needy project folder](https://drive.google.com/drive/u/0/folders/1LBs3yB2SPc4g9qvxOOrUnLO7lm03_K3r)  
**Repository copy:** [01_VoN_Complete_Data_Model.drawio](01_VoN_Complete_Data_Model.drawio)  
**Scope:** Operational programme data from mobilisation through post-placement follow-up, plus IDS users and managed dropdowns

## 1. Review order

1. Open **Programme Journey** for the senior-arranged operational hierarchy and supporting-system overview.
2. Open **Detailed Entity Model** for columns, IDs, foreign keys and relationship cardinalities.
3. Open **Dropdown and Lookup Configuration** for every field that should be selected rather than typed.
4. Use this guide for table purpose, grain and confirmed business rules.

The model contains **18 VoN tables**: 13 operational tables and 5 supporting tables. Supabase `auth.users` is shown as an external managed authentication source; it is not recreated as a VoN table. Assessments remains planned for Phase 2.

## 2. Confirmed programme journey

Mobilisation and the Candidate profile remain in the same **Candidates** table. The record now includes `mobilization_start_date`, `mobilization_end_date` and `mobilizer_user_id`. Registration date is not stored on Candidates.

Formal batch registration is a separate event. When the candidate reports to a centre and confirms joining a batch, a **Registration** maps the Candidate to the Training Batch and stores `registration_date`. A candidate may join multiple batches over time, but can have only one active Registration at a time. A later Registration is allowed after completion, passing, discontinuation or dropout.

`Candidate (mobilisation and profile) → Registration → Training Batch → Training → Placement Attempt → Post-Placement Follow-up`

The existing donor-to-project relationship remains unchanged until the organisation confirms otherwise.

## 3. Entity inventory

| No. | Entity | One row represents | Primary key | Important foreign keys | Status |
|---:|---|---|---|---|---|
| 01 | Candidates | One person from initial mobilisation through confirmed profile | `candidate_id` | `mobilizer_user_id` | Initial launch |
| 02 | Centres | One VoN training centre | `centre_id` | None; trainers use table 15 | Initial launch |
| 03 | Projects | One donor-supported project | `project_id` | `responsible_leader_user_id` | Initial launch |
| 04 | Training Batches | One cohort at a centre under a project | `batch_id` | `centre_id`, `project_id`; trainers use table 16 | Initial launch |
| 05 | Registrations | One candidate joining one training batch | `registration_id` | `candidate_id`, `batch_id`, `mobilizer_user_id` | Initial launch |
| 06 | Modules | One reusable curriculum module/topic | `module_id` | `managed_by_user_id` | Initial launch |
| 07 | Training Sessions | One planned or delivered batch session | `session_id` | `batch_id`, `module_id`, `trainer_user_id` | Initial launch |
| 08 | Daily Attendance | One registration on one training date | `attendance_id` | `registration_id`, `recorded_by_user_id` | Initial launch |
| 09 | Assessments | One registration result for a module and assessment point | `assessment_id` | `registration_id`, `module_id`, `assessed_by_user_id` | Phase 2 |
| 10 | Employers | One employer organisation | `employer_id` | `placement_coordinator_user_id` | Initial launch |
| 11 | Job Opportunities | One vacancy opened by an employer | `opportunity_id` | `employer_id`, `placement_coordinator_user_id` | Initial launch |
| 12 | Placement Attempts | One candidate attempt for a job opportunity | `placement_attempt_id` | `candidate_id`, optional `opportunity_id`, coordinator user | Initial launch |
| 13 | Post-Placement Follow-ups | One retention observation at a checkpoint | `post_followup_id` | `placement_attempt_id`, optional employer, coordinator user | Initial launch |
| 14 | User Profiles | One application profile for a Supabase-authenticated staff user | `user_id` | `user_id → auth.users.id` | Supporting |
| 15 | Centre Staff Assignments | One trainer assignment to one centre | `centre_staff_assignment_id` | `centre_id`, `user_id` | Supporting |
| 16 | Batch Staff Assignments | One trainer assignment to one batch | `batch_staff_assignment_id` | `batch_id`, `user_id` | Supporting |
| 17 | Lookup Categories | One centrally managed dropdown group | `lookup_category_id` | `created_by_user_id` | Supporting |
| 18 | Lookup Values | One selectable value within a dropdown group | `lookup_value_id` | `lookup_category_id`, `created_by_user_id` | Supporting |

## 4. User and staff mapping design

- Supabase `auth.users` is the standard authentication source.
- **User Profiles** is the VoN application profile keyed by `auth.users.id`.
- `role` is a controlled field on User Profiles. The approved values are **Mobilizer**, **Trainer**, **Placement Coordinator** and **Leader**.
- There is **no separate Roles table**. Authorized people assign or change the role.
- Operational tables store staff foreign keys, not typed names.
- Multiple trainers are handled through **Centre Staff Assignments** and **Batch Staff Assignments**, with assignment type and effective dates.
- Employers, Job Opportunities, Placement Attempts and Post-Placement Follow-ups identify the responsible Placement Coordinator.
- Projects identify the responsible Leader.

## 5. Main relationship rules

All diagram relationships use orthogonal connectors and centred plain-language labels such as **1 to 1** and **1 to many**.

| Parent | Child | Cardinality | Rule |
|---|---|---|---|
| Supabase `auth.users` | 14 User Profiles | 1 to 1 | One application profile per authenticated staff user |
| 14 User Profiles | Staff-owned operational records | 1 to many | One staff member can own or record multiple operational records |
| 14 User Profiles | 15 Centre Staff Assignments | 1 to many | A trainer can be assigned to multiple centres over time |
| 02 Centres | 15 Centre Staff Assignments | 1 to many | A centre can have primary and co-trainer assignments |
| 14 User Profiles | 16 Batch Staff Assignments | 1 to many | A trainer can be assigned to multiple batches over time |
| 04 Training Batches | 16 Batch Staff Assignments | 1 to many | A batch can have primary and co-trainer assignments |
| 17 Lookup Categories | 18 Lookup Values | 1 to many | Each managed dropdown group contains multiple selectable values |
| 01 Candidates | 05 Registrations | 1 to many | A candidate may join multiple batches over time, but only one can be active at once |
| 02 Centres | 04 Training Batches | 1 to many | A centre hosts multiple batches |
| 03 Projects | 04 Training Batches | 1 to many | A project supports multiple batches |
| 04 Training Batches | 05 Registrations | 1 to many | A batch has multiple candidate registrations |
| 04 Training Batches | 07 Training Sessions | 1 to many | A batch has multiple sessions; the count is not fixed at 45 |
| 06 Modules | 07 Training Sessions | 1 to many | A module can be delivered in multiple sessions |
| 05 Registrations | 08 Daily Attendance | 1 to many | A registration has multiple dated attendance records |
| 05 Registrations | 09 Assessments | 1 to many | A registration can have multiple module assessment results |
| 10 Employers | 11 Job Opportunities | 1 to many | An employer can open multiple opportunities |
| 01 Candidates | 12 Placement Attempts | 1 to many | A candidate can make multiple placement attempts |
| 11 Job Opportunities | 12 Placement Attempts | 1 to many | An opportunity can receive multiple candidate attempts |
| 12 Placement Attempts | 13 Post-Placement Follow-ups | 1 to many | A verified joining can have multiple retention observations |

## 6. Dropdown and lookup configuration

The third diagram tab is the centralized configuration register requested in senior review. It lists:

- controlled role selection on User Profiles;
- managed candidate fields such as gender, disability type and registration source;
- status fields across registration, batch, sessions, attendance, assessment, opportunity, placement and follow-up;
- entity lookups such as Candidate, Batch, Centre, Module, Employer and Opportunity;
- staff lookups filtered by role.

Admin-editable dropdown options are stored through **Lookup Categories** and **Lookup Values**. Foreign-key entity selections remain normal database lookups and are not duplicated as lookup values.

## 7. Core validation rules

- Every operational record uses a stable ID; names and row numbers are never keys.
- Registration date is stored only on Registrations.
- Candidates stores mobilisation start and end dates.
- A new Registration is created whenever a Candidate later joins another Batch; earlier registrations are not overwritten.
- Only one Registration can be active for a Candidate at a time.
- A Registration's Centre is derived through its Training Batch.
- Staff names are selected through User Profiles foreign keys.
- User role is controlled but is not normalized into a separate table.
- Daily Attendance must be unique for the same `registration_id` and date.
- Session number must be unique within a batch; actual session counts may be 5–6 or another valid count.
- Every Training Session must reference a Module.
- Assessments can use only Baseline or Inline unless the rule is later changed.
- Placement joining cannot be verified without a joining date.
- Post-placement checkpoints are restricted to 1, 3, 6, 12 or 24 months.
- Foreign-key and dropdown values must come from active validated records.

## 8. Diagram and file standards

- The senior-arranged hierarchy and all existing operational-table positions are retained.
- Supporting tables are added only in unused areas.
- Detailed tables use two columns: **Column name** and **Data type / key**.
- Reviewer-facing names do not use `core.` or database schema prefixes.
- Table shapes are rectangular and compact.
- Relationships use orthogonal connectors with centred word-and-number cardinalities.
- Modules remains green because it is part of training.
- The editable master remains in the Voice of Needy Google Drive project folder.
- Share the Google Drive file link, not an `app.diagrams.net` link.
- Update the Drive master, GitHub copy, guide and feedback tracker together after approved changes.

## 9. Pending confirmation

Confirm with Praveena whether any additional operational tables need a responsible-user field. The currently approved mappings are included in the diagram; no frontend-inferred additions have been introduced.
