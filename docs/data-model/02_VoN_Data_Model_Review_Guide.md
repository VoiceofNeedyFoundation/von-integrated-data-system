# Voice of Needy Integrated Data System

## Data Model Review Guide

**Review status:** Updated draft for organisational review — 10 December 2026  
**Companion diagram:** `01_VoN_Complete_Data_Model.drawio`  
**Scope:** Operational programme data from mobilisation through post-placement follow-up

**[Open the complete editable model directly in Draw.io](https://app.diagrams.net/#Uhttps%3A%2F%2Fraw.githubusercontent.com%2FVoiceofNeedyFoundation%2Fvon-integrated-data-system%2Fmain%2Fdocs%2Fdata-model%2F01_VoN_Complete_Data_Model.drawio)**

## 1. Review order

1. Open **Programme Journey** to understand the operational sequence.
2. Open **Detailed Entity Model** to review table columns, IDs, foreign keys and cardinalities.
3. Use this guide to understand the purpose and grain of every table.

The model excludes raw migration evidence, verification sheets, import logs, universal audit logs and reporting views. These are migration, implementation or reporting components—not operational programme entities.

## 2. Confirmed programme journey

There are **two different registration moments**:

1. **Initial mobilization registration:** a prospect is contacted and confirms interest. This is held in **Mobilizations**. A permanent Candidate profile can then be created.
2. **Batch registration at the centre:** when a candidate joins a training batch, a **Registration** record is created. It maps that candidate to that specific Training Batch and indirectly to its Centre.

A candidate can join more than one batch over time. Therefore, Registrations is retained as the junction between Candidates and Training Batches.

`Mobilization → Candidate → Registration → Training Batch → Training → Placement → Post-placement follow-up`

## 3. Entity inventory

| Table | Entity | Grain: one row represents | Primary key | Important foreign keys | Launch status |
|---|---|---|---|---|---|
| 01 | Mobilizations | One prospect and initial mobilization-registration record | `mobilization_id` | `candidate_id` when created | Initial launch |
| 02 | Candidates | One permanent person profile | `candidate_id` | None | Initial launch |
| 03 | Centres | One VoN training centre | `centre_id` | None | Initial launch |
| 04 | Projects | One donor-supported project | `project_id` | None | Initial launch |
| 05 | Training Batches | One training cohort at a centre under a project | `batch_id` | `centre_id`, `project_id` | Initial launch |
| 06 | Registrations | One candidate joining one training batch | `registration_id` | `candidate_id`, `batch_id` | Initial launch |
| 07 | Modules | One reusable curriculum module | `module_id` | None | Initial launch |
| 08 | Training Sessions | One planned or delivered batch session for a module | `session_id` | `batch_id`, `module_id` | Initial launch |
| 09 | Daily Attendance | One registration on one training date | `attendance_id` | `registration_id` | Initial launch |
| 10 | Assessments | One registration's result at one module and assessment point | `assessment_id` | `registration_id`, `module_id` | Phase 2 |
| 11 | Employers | One employer organisation | `employer_id` | None | Initial launch |
| 12 | Job Opportunities | One vacancy offered by an employer | `opportunity_id` | `employer_id` | Initial launch |
| 13 | Placement Attempts | One candidate's attempt for one job opportunity | `placement_attempt_id` | `candidate_id`, `registration_id`, optional `opportunity_id` | Initial launch |
| 14 | Post-Placement Follow-ups | One retention observation at one defined checkpoint | `post_followup_id` | `placement_attempt_id`, `candidate_id`, optional `current_employer_id` | Initial launch |

## 4. Confirmed structural decisions

### Registrations replace Enrolments

- Rename **Enrolments** to **Registrations** throughout the diagram, database keys, descriptions and documentation.
- Rename `enrolment_id` to `registration_id`.
- A Registration represents the later, formal batch-registration event at the training centre—not the initial mobilisation registration.
- One Candidate can have many Registrations; one Training Batch can have many Registrations.
- A Candidate may hold **only one active Registration at a time**. A later batch Registration is allowed after the earlier one is completed, passed or dropped out.

### Modules are now a reference entity

- Add **Modules** as Table 07.
- Each Training Session includes `module_id`.
- Each Assessment includes `module_id`.
- This supports module-wise delivery and assessment reporting.

### Assessments are module-wise

- Assessments remain **Phase 2**.
- Replace `domain` with `module_id`.
- The supported assessment points are **Baseline** and **Inline**.
- **Midline** is removed from the model.

### Placement attempt follow-ups are merged

- The separate **Placement Attempt Follow-ups** table has been removed.
- The necessary outcome and follow-up fields now sit in **Placement Attempts**: result, rejection reason, next action, next follow-up date and notes.
- A Placement Attempt links to `registration_id`, so the relevant training cycle remains clear where a candidate has joined multiple batches.

### Post-placement follow-ups have defined checkpoints

The Post-Placement Follow-ups table supports these checkpoints:

- 1 month
- 3 months
- 6 months
- 12 months
- 24 months

Each record captures employment status, current employer, current role, monthly salary, reason for leaving when applicable, and deployment/work location.

### Mobilization fields

Mobilizations include:

- `target_mobilization_month`
- `mobilizer_name`
- registration source, initial registration decision and optional Candidate link

A future Staff/User reference entity can replace `mobilizer_name` with `mobilizer_id` when that is in scope.

### Batch dates

Training Batches hold planned and actual dates separately:

- `planned_start_date`
- `planned_end_date`
- `actual_start_date`
- `actual_end_date`

### Projects and donors

The current donor-to-project arrangement remains unchanged. Projects remain separate reference records and Training Batches link through `project_id`. A dedicated Donors or Project–Donor mapping design will be added only if the funding rule changes.

## 5. Main relationship rules

In the diagram, every straight connector has one centred, plain-language cardinality label—for example, **1 to many** or **1 to optional 1**. The label is placed at the middle of the arrow.

| Parent | Child | Cardinality | Rule |
|---|---|---|---|
| 01 Mobilizations | 02 Candidates | 1 to 0..1 | A mobilization may create one Candidate after initial registration is confirmed |
| 02 Candidates | 06 Registrations | 1 to many | A candidate may join more than one batch, but only one Registration can be active at a time; a later batch is allowed after completion, passing or dropout |
| 03 Centres | 05 Training Batches | 1 to many | A centre hosts multiple batches |
| 04 Projects | 05 Training Batches | 1 to many | A project supports multiple batches |
| 05 Training Batches | 06 Registrations | 1 to many | A batch has multiple candidate registrations |
| 05 Training Batches | 08 Training Sessions | 1 to many | A batch has multiple sessions |
| 07 Modules | 08 Training Sessions | 1 to many | A module can be delivered in multiple sessions |
| 06 Registrations | 09 Daily Attendance | 1 to many | A registration has multiple dated attendance records |
| 06 Registrations | 10 Assessments | 1 to many | A registration can have multiple assessment results |
| 07 Modules | 10 Assessments | 1 to many | A module can have multiple candidate assessment results |
| 11 Employers | 12 Job Opportunities | 1 to many | An employer can open multiple opportunities |
| 02 Candidates | 13 Placement Attempts | 1 to many | A candidate can make multiple placement attempts |
| 06 Registrations | 13 Placement Attempts | 1 to many | Each attempt is linked to the candidate's relevant batch registration |
| 12 Job Opportunities | 13 Placement Attempts | 1 to many | An opportunity can receive multiple candidate attempts |
| 13 Placement Attempts | 14 Post-Placement Follow-ups | 1 to many | A verified joining can have multiple retention observations |
| 11 Employers | 14 Post-Placement Follow-ups | 0..1 to many | A later follow-up may record a current employer |

## 6. Core validation rules

- Every operational record uses a stable ID; names and row numbers are never keys.
- A Candidate is created only after a positive initial registration decision.
- A new Registration is created every time a Candidate joins a Batch; previous registrations are never overwritten.
- A Registration's Centre is derived through its Training Batch's `centre_id`.
- Daily Attendance must be unique for the same `registration_id` and date.
- Session number must be unique within a batch.
- Every Training Session must reference a Module.
- Assessments must use only Baseline or Inline as the assessment point.
- Assessment score cannot exceed maximum score.
- Actual batch dates must not replace planned dates.
- Placement Attempts must reference the relevant Candidate and Registration.
- Joining cannot be marked verified without a joining date.
- Post-placement checkpoints must be restricted to 1, 3, 6, 12 or 24 months.
- Foreign-key values must come from validated parent records; unmatched migration records remain in a separate review process.

## 7. Diagram and naming standards

- Reviewer-facing entity names do not use `core.` or database schema prefixes.
- Detailed entities use the agreed two-column format: **Column name** and **Data type / key**.
- The approved diagram layout, rectangular table shapes and straight relationship lines are retained.
- One centred, plain-language cardinality label is included on every relationship.
- Colours distinguish person/outreach, reference, training, employment activity, employment outcome and Phase 2 entities.
- The database schema decision is deferred to implementation; this is the business data model.

## 8. Remaining implementation clarifications

1. Confirm whether any session can cover more than one module. If yes, replace the simple `module_id` in Training Sessions with a Session–Module mapping table.
2. Confirm the exact business definition and spelling of **Inline** for the assessment data dictionary.
3. Confirm whether a post-placement checkpoint is optional when the candidate cannot be contacted.
4. Confirm whether to introduce a Staff/User reference table for `mobilizer_id` in a later implementation phase.
