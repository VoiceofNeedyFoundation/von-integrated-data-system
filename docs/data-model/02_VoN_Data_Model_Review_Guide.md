# Voice of Needy Integrated Data System

## Data Model Review Guide

**Review status:** Updated after senior and Praveena call review — 17 December 2026  
**Editable master diagram:** [Google Drive — 01_VoN_Complete_Data_Model.drawio](https://drive.google.com/file/d/1mcsR1orR3E8hCFJ-W36eSEWbwfhbUXsG/view?usp=sharing)  
**Project folder:** [Voice of Needy project folder](https://drive.google.com/drive/u/0/folders/1LBs3yB2SPc4g9qvxOOrUnLO7lm03_K3r)  
**Repository copy:** [01_VoN_Complete_Data_Model.drawio](01_VoN_Complete_Data_Model.drawio)  
**Scope:** Thirteen operational programme tables from mobilisation through post-placement follow-up, plus one internal dropdown-configuration table; staff lookups map to the existing Supabase user/authentication source

## 1. Review order

1. Open **Programme Journey** for the senior-arranged operational hierarchy.
2. Open **Detailed Entity Model** for columns, IDs, foreign keys and relationship cardinalities.
3. Open **Dropdown and Lookup Configuration** for every field that should be selected rather than typed.
4. Use this guide for table purpose, grain and confirmed business rules.

The model contains **13 VoN operational tables plus one internal system-configuration table, `dropdown_options`**. No separate staff, role, staff-assignment, lookup-category or lookup-value tables have been added. Staff fields reference the existing Supabase user/authentication source. Assessments remains planned for Phase 2.

## 2. Confirmed programme journey

Mobilisation and the Candidate profile remain in the same **Candidates** table. The record now includes `mobilization_start_date`, `mobilization_end_date` and `mobilizer_user_id`. Registration date is not stored on Candidates.

Formal batch registration is a separate event. When the candidate reports to a centre and confirms joining a batch, a **Registration** maps the Candidate to the Training Batch and stores `registration_date`. A candidate may join multiple batches over time, but can have only one active Registration at a time. A later Registration is allowed after completion, passing, discontinuation or dropout.

`Candidate (mobilisation and profile) → Registration → Training Batch → Training → Placement Attempt → Post-Placement Follow-up`

The existing donor-to-project relationship remains unchanged until the organisation confirms otherwise.

## 3. Entity inventory

| No. | Entity | One row represents | Primary key | Important foreign keys | Status |
|---:|---|---|---|---|---|
| 01 | Candidates | One person from initial mobilisation through confirmed profile | `candidate_id` | `mobilizer_user_id` | Initial launch |
| 02 | Centres | One VoN training centre | `centre_id` | `primary_trainer_user_id`, optional `co_trainer_user_id` | Initial launch |
| 03 | Projects | One donor-supported project | `project_id` | None currently confirmed | Initial launch |
| 04 | Training Batches | One cohort at a centre under one project | `batch_id` | `centre_id`, `project_id`, `trainer_user_id` | Initial launch |
| 05 | Registrations | One candidate joining one training batch | `registration_id` | `candidate_id`, `batch_id`, `registered_by_user_id`, `employment_readiness_coordinator_user_id` | Initial launch |
| 06 | Modules | One reusable curriculum module/topic | `module_id` | None currently confirmed | Initial launch |
| 07 | Training Sessions | One planned or delivered batch session | `session_id` | `batch_id`, `module_id`, `trainer_user_id` | Initial launch |
| 08 | Daily Attendance | One registration on one training date | `attendance_id` | `registration_id`, `recorded_by_user_id` | Initial launch |
| 09 | Assessments | One registration result for a module and assessment point | `assessment_id` | `registration_id`, `module_id`, `assessed_by_user_id` | Phase 2 |
| 10 | Employers | One employer organisation | `employer_id` | `placement_coordinator_user_id` | Initial launch |
| 11 | Job Opportunities | One vacancy opened by an employer | `opportunity_id` | `employer_id`, `placement_coordinator_user_id` | Initial launch |
| 12 | Placement Attempts | One candidate attempt for a job opportunity | `placement_attempt_id` | `candidate_id`, optional `opportunity_id`, coordinator user | Initial launch |
| 13 | Post-Placement Follow-ups | One retention observation at a checkpoint | `post_followup_id` | `placement_attempt_id`, optional employer, coordinator user | Initial launch |
| 14 | Dropdown Options | One admin-managed option within one dropdown category | `option_id` | None; consumed by the frontend using `category` and `option_value` | System configuration |

## 4. User and staff mapping design

- The existing Supabase user/authentication source is used directly; the data model does not add a second user or staff table.
- The current operational roles are **Administrator**, **Mobilizer**, **Trainer** and **Placement Coordinator**.
- There is no separate Roles or Staff Assignments table.
- Operational tables store staff user foreign keys, not typed names.
- Centres store primary and co-trainer user fields; Training Batches store the responsible trainer user field.
- Employers, Job Opportunities, Placement Attempts and Post-Placement Follow-ups identify the responsible Placement Coordinator.
- Formal batch registration uses `registered_by_user_id` and is assigned to a Mobilizer, following Praveena's confirmed stage-ownership boundary.
- Employment-readiness work recorded through `profile_developed`, `resume_ready` and `interview_preparation_completed` is assigned through `employment_readiness_coordinator_user_id`, filtered to Placement Coordinators.

## 5. Main relationship rules

All diagram relationships use orthogonal connectors and centred plain-language labels such as **1 to 1** and **1 to many**.

| Parent | Child | Cardinality | Rule |
|---|---|---|---|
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

The third diagram tab is the centralized configuration register requested in senior review. It contains the one internal `dropdown_options` system table and lists:

- controlled role selection from the existing user/authentication source;
- managed candidate fields such as gender, disability type and registration source;
- status fields across registration, batch, sessions, attendance, assessment, opportunity, placement and follow-up;
- entity lookups such as Candidate, Batch, Centre, Module, Employer and Opportunity;
- staff lookups filtered by role.

The `dropdown_options` table stores `option_id`, `category`, `option_value`, `display_label`, `display_order`, `is_active`, `created_at` and `updated_at`. It enforces uniqueness on `(category, option_value)`. Foreign-key entity selections remain normal database lookups and staff selections continue to use Supabase users; neither is duplicated in this configuration table. Exact production option values will be managed through the IDS admin interface after VoN confirms them.

## 7. Core validation rules

- Every operational record uses a stable ID; names and row numbers are never keys.
- Registration date is stored only on Registrations.
- Candidates stores mobilisation start and end dates.
- A new Registration is created whenever a Candidate later joins another Batch; earlier registrations are not overwritten.
- Only one Registration can be active for a Candidate at a time.
- A Registration's Centre is derived through its Training Batch.
- Staff names are selected through foreign keys to the existing Supabase user/authentication source.
- Registration is recorded by a Mobilizer; employment-readiness work is assigned to a Placement Coordinator.
- User role is controlled in the existing authentication setup; the data model does not add a roles table.
- Daily Attendance must be unique for the same `registration_id` and date.
- Session number must be unique within a batch; actual session counts may be 5–6 or another valid count.
- Every Training Session must reference a Module.
- Assessments can use only Baseline or Inline unless the rule is later changed.
- Placement joining cannot be verified without a joining date.
- Post-placement checkpoints are restricted to 1, 3, 6, 12 or 24 months.
- Foreign-key and dropdown values must come from active validated records.

## 8. Diagram and file standards

- The senior-arranged hierarchy and all existing operational-table positions are retained.
- No extra staff, role or assignment entities are added. One internal `dropdown_options` table supports admin-managed option lists without adding separate tables for each dropdown category.
- Detailed tables use two columns: **Column name** and **Data type / key**.
- Reviewer-facing names do not use `core.` or database schema prefixes.
- Table shapes are rectangular and compact.
- Relationships use orthogonal connectors with centred word-and-number cardinalities.
- Modules remains green because it is part of training.
- The editable master remains in the Voice of Needy Google Drive project folder.
- Share the Google Drive file link, not an `app.diagrams.net` link.
- Update the Drive master, GitHub copy, guide and feedback tracker together after approved changes.

## 9. Connector standard

Every relationship is routed as an orthogonal connector with explicit waypoints. Automated validation confirms that no relationship segment passes through a non-endpoint table on either diagram page.
