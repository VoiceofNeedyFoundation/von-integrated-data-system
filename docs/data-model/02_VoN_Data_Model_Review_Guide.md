# Voice of Needy Integrated Data System

## Data Model Review Guide

**Review status:** Updated after senior review — 14 December 2026  
**Editable master diagram:** [Google Drive — 01_VoN_Complete_Data_Model [Swapneel Review].drawio](https://drive.google.com/file/d/1mcsR1orR3E8hCFJ-W36eSEWbwfhbUXsG/view?usp=sharing)  
**Project folder:** [Voice of Needy project folder](https://drive.google.com/drive/u/0/folders/1LBs3yB2SPc4g9qvxOOrUnLO7lm03_K3r)  
**Repository copy:** `01_VoN_Complete_Data_Model.drawio`  
**Scope:** Operational programme data from mobilisation through post-placement follow-up

## 1. Review order

1. Open **Programme Journey** for the operational hierarchy.
2. Open **Detailed Entity Model** for columns, IDs, foreign keys and cardinalities.
3. Use this guide for the purpose and grain of each table.

The model contains **13 tables**: 12 initial-launch tables and Assessments planned for Phase 2. Raw migration evidence, verification sheets, import logs, universal audit logs and reporting views are outside the operational model.

## 2. Confirmed programme journey

Mobilisation and the Candidate profile are now tracked in the same **Candidates** table. A Candidate record starts at initial mobilisation and continues through registration confirmation and profile completion.

Formal batch registration remains a separate event. When the candidate joins a training batch at a centre, a **Registration** record maps the Candidate to that Training Batch. A candidate can join multiple batches over time, but only one Registration can be active at a time.

`Candidate (mobilisation and profile) → Registration → Training Batch → Training → Placement Attempt → Post-Placement Follow-up`

## 3. Entity inventory

| Table | Entity | Grain: one row represents | Primary key | Important foreign keys | Launch status |
|---|---|---|---|---|---|
| 01 | Candidates | One person tracked from initial mobilisation through confirmed candidate profile | `candidate_id` | None | Initial launch |
| 02 | Centres | One VoN training centre | `centre_id` | None | Initial launch |
| 03 | Projects | One donor-supported project | `project_id` | None | Initial launch |
| 04 | Training Batches | One training cohort at a centre under a project | `batch_id` | `centre_id`, `project_id` | Initial launch |
| 05 | Registrations | One candidate joining one training batch | `registration_id` | `candidate_id`, `batch_id` | Initial launch |
| 06 | Modules | One reusable curriculum module | `module_id` | None | Initial launch |
| 07 | Training Sessions | One planned or delivered batch session for a module | `session_id` | `batch_id`, `module_id` | Initial launch |
| 08 | Daily Attendance | One registration on one training date | `attendance_id` | `registration_id` | Initial launch |
| 09 | Assessments | One registration's result for one module and assessment point | `assessment_id` | `registration_id`, `module_id` | Phase 2 |
| 10 | Employers | One employer organisation | `employer_id` | None | Initial launch |
| 11 | Job Opportunities | One vacancy offered by an employer | `opportunity_id` | `employer_id` | Initial launch |
| 12 | Placement Attempts | One candidate's attempt for one job opportunity | `placement_attempt_id` | `candidate_id`, optional `opportunity_id` | Initial launch |
| 13 | Post-Placement Follow-ups | One retention observation at one defined checkpoint | `post_followup_id` | `placement_attempt_id`, optional `current_employer_id` | Initial launch |

## 4. Confirmed structural decisions

### Candidates include mobilisation

- Mobilizations is no longer a separate table.
- Candidates holds the person profile and the relevant mobilisation fields.
- The retained mobilisation fields include target mobilisation month, mobilizer name, registration source, follow-up responses and initial registration decision.
- Duplicate person fields from the earlier Mobilizations table were consolidated into the Candidate profile.
- `financial_year` was removed as marked during senior review.
- Formal batch allocation is not stored in Candidates; it remains in Registrations.

### Registrations map Candidates to Training Batches

- A Registration represents formal batch registration at the training centre.
- One Candidate can have many Registrations over time.
- One Training Batch can have many Registrations.
- A Candidate may hold only one active Registration at a time.
- A later Registration is allowed after completion, passing, discontinuation or dropout.

### Modules are part of training

- Modules is a training reference entity and is coloured green in both diagram pages.
- Each Training Session includes `module_id`.
- Each Assessment includes `module_id`.

### Assessments remain Phase 2

- Assessment results are module-wise.
- Supported assessment points are **Baseline** and **Inline**.
- **Midline** is not included.

### Placement flow is simplified

- Placement Attempts links directly to Candidates and optionally to Job Opportunities.
- `registration_id` was removed from Placement Attempts as marked during senior review.
- Attempt outcome and follow-up fields remain within Placement Attempts.
- Post-Placement Follow-ups links through `placement_attempt_id`.
- The duplicate `candidate_id` was removed from Post-Placement Follow-ups because the Candidate is derived through the Placement Attempt.

### Post-placement checkpoints

Post-Placement Follow-ups supports checkpoints at 1, 3, 6, 12 and 24 months. Each record can capture employment status, current employer, role, monthly salary, reason for leaving and deployment/work location.

### Training Batch dates

Training Batches stores planned and actual dates separately:

- `planned_start_date`
- `planned_end_date`
- `actual_start_date`
- `actual_end_date`

### Projects and donors

The existing donor-to-project arrangement remains unchanged. Training Batches links to Projects through `project_id`. A dedicated Donors or Project–Donor mapping will be added only if the funding rule changes.

## 5. Main relationship rules

All table relationships use **orthogonal connectors** to avoid crossing through tables. Each connector has one centred, plain-language cardinality label.

| Parent | Child | Cardinality | Rule |
|---|---|---|---|
| 01 Candidates | 05 Registrations | 1 to many | A candidate may join multiple batches over time, with only one active Registration at a time |
| 02 Centres | 04 Training Batches | 1 to many | A centre hosts multiple batches |
| 03 Projects | 04 Training Batches | 1 to many | A project supports multiple batches |
| 04 Training Batches | 05 Registrations | 1 to many | A batch has multiple candidate registrations |
| 04 Training Batches | 07 Training Sessions | 1 to many | A batch has multiple sessions |
| 06 Modules | 07 Training Sessions | 1 to many | A module can be delivered in multiple sessions |
| 05 Registrations | 08 Daily Attendance | 1 to many | A registration has multiple dated attendance records |
| 05 Registrations | 09 Assessments | 1 to many | A registration can have multiple assessment results |
| 06 Modules | 09 Assessments | 1 to many | A module can have multiple assessment results |
| 10 Employers | 11 Job Opportunities | 1 to many | An employer can open multiple opportunities |
| 01 Candidates | 12 Placement Attempts | 1 to many | A candidate can make multiple placement attempts |
| 11 Job Opportunities | 12 Placement Attempts | 1 to many | An opportunity can receive multiple candidate attempts |
| 12 Placement Attempts | 13 Post-Placement Follow-ups | 1 to many | A verified joining can have multiple retention observations |
| 10 Employers | 13 Post-Placement Follow-ups | 0 or 1 to many | A later follow-up may identify the current employer |

## 6. Core validation rules

- Every operational record uses a stable ID; names and row numbers are never keys.
- A Candidate record may begin during mobilisation and is updated as registration is confirmed and the profile is completed.
- A new Registration is created whenever a Candidate joins another Batch; earlier Registrations are not overwritten.
- Only one Registration can be active for a Candidate at a time.
- A Registration's Centre is derived through its Training Batch.
- Daily Attendance must be unique for the same `registration_id` and date.
- Session number must be unique within a batch.
- Every Training Session must reference a Module.
- Assessments can use only Baseline or Inline.
- Assessment score cannot exceed maximum score.
- Actual batch dates must not replace planned dates.
- Placement Attempts must reference a Candidate and may reference a Job Opportunity.
- Joining cannot be verified without a joining date.
- Post-placement checkpoints are restricted to 1, 3, 6, 12 or 24 months.
- Foreign-key values must come from validated parent records.

## 7. Diagram and naming standards

- Reviewer-facing table names do not use `core.` or database schema prefixes.
- Detailed tables use two columns: **Column name** and **Data type / key**.
- The senior-reviewed hierarchy and compact layout are retained.
- Table shapes are rectangular with no unnecessary bottom whitespace.
- Relationships use orthogonal connectors and avoid crossing through tables.
- One centred plain-language cardinality label appears on each relationship.
- Modules uses the green training colour.
- Colours distinguish person/outreach, references, training, employment activity, employment outcomes and Phase 2.
- The database schema decision remains deferred; this is the business data model.

## 8. File management and sharing

- The editable master Draw.io file is stored in the Voice of Needy project folder on Google Drive.
- Reviewers should receive the Google Drive file link, not an `app.diagrams.net` link.
- The GitHub copy and this guide must be updated whenever the approved Drive model changes.

## 9. Remaining implementation clarifications

1. Confirm whether a Training Session can cover more than one Module. If yes, replace the single `module_id` with a Session–Module mapping table.
2. Confirm the exact business definition and spelling of **Inline**.
3. Confirm whether post-placement checkpoints are optional when a candidate cannot be contacted.
4. Confirm whether to introduce a Staff/User reference table for mobilizers in a later phase.
