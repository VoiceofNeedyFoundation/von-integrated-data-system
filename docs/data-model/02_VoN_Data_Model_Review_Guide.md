# Voice of Needy Integrated Data System

## Data Model Review Guide

**Review status:** Final draft for organisational review  
**Companion diagram:** `01_VoN_Complete_Data_Model.drawio`  
**Scope:** Operational programme data from mobilization through post-placement follow-up

**[Open the complete editable model directly in Draw.io](https://app.diagrams.net/#Uhttps%3A%2F%2Fraw.githubusercontent.com%2FVoiceofNeedyFoundation%2Fvon-integrated-data-system%2Fmain%2Fdocs%2Fdata-model%2F01_VoN_Complete_Data_Model.drawio)**

## 1. Review order

1. Open **Programme Journey** in the Draw.io file to understand the complete flow.
2. Open **Detailed Entity Model** to review table columns, data types, primary keys, foreign keys and cardinalities.
3. Use this guide to review the purpose and grain of each table and the decisions that shape the model.

The model intentionally excludes raw migration evidence, verification sheets, import logs, universal audit logs and reporting views. These are implementation or migration components, not operational programme entities.

## 2. Programme journey

Mobilization records prospective candidates. A permanent candidate profile is created only after registration. Candidates can enrol in one or more training batches. Batches belong to a centre and project and have planned/delivered sessions. Attendance and future assessments belong to a specific enrolment. Employers create job opportunities. Candidates progress through placement attempts, attempt-stage follow-ups and post-placement retention checks.

## 3. Entity inventory

| Table | Entity | Grain: one row represents | Primary key | Important foreign keys | Launch status |
|---|---|---|---|---|---|
| 01 | Mobilizations | One prospective candidate/mobilization record | `mobilization_id` | `candidate_id` when registered | Initial launch |
| 02 | Candidates | One permanent registered person | `candidate_id` | None | Initial launch |
| 03 | Centres | One VoN training centre | `centre_id` | None | Initial launch |
| 04 | Projects | One donor-supported project | `project_id` | None | Initial launch |
| 05 | Training Batches | One training cohort | `batch_id` | `centre_id`, `project_id` | Initial launch |
| 06 | Enrolments | One candidate’s training attempt in one batch | `enrolment_id` | `candidate_id`, `batch_id` | Initial launch |
| 07 | Training Sessions | One planned or delivered batch session | `session_id` | `batch_id` | Initial launch |
| 08 | Daily Attendance | One enrolment on one training date | `attendance_id` | `enrolment_id` | Initial launch |
| 09 | Assessments | One enrolment, assessment point, domain and attempt | `assessment_id` | `enrolment_id` | Phase 2 |
| 10 | Employers | One employer organisation | `employer_id` | None | Initial launch |
| 11 | Job Opportunities | One vacancy/opportunity offered by an employer | `opportunity_id` | `employer_id` | Initial launch |
| 12 | Placement Attempts | One candidate attempting one job opportunity | `placement_attempt_id` | `candidate_id`, optional `enrolment_id`, `opportunity_id` | Initial launch |
| 13 | Placement Attempt Follow-ups | One dated placement-stage interaction | `attempt_followup_id` | `placement_attempt_id`, `candidate_id` | Initial launch |
| 14 | Post-Placement Follow-ups | One dated retention/income observation | `post_followup_id` | `placement_attempt_id`, `candidate_id`, optional `current_employer_id` | Initial launch |

## 4. Table definitions

### Table 01 — Mobilizations

Stores people contacted before formal registration. A mobilization record may exist without a candidate record. `candidate_id` is populated only after registration.

Key fields include financial year, mobilizer name, registration source, prospect name, contact number, basic profile details, three call-response fields, registration decision and the optional candidate link.

### Table 02 — Candidates

Stores permanent personal details once. It does not store batch, current stage or placement status because those values can change and are represented by enrolments and placement attempts.

Key fields include name, gender, date of birth, contact details, disability details, address, education, family income, guardian and registration date.

### Table 03 — Centres

Provides one reusable centre record so centre location, capacity and trainer details are not repeated across batches.

### Table 04 — Projects

Provides one project and donor reference. Batches use `project_id` for consistent project/donor reporting. If multiple donors fund one project in the future, a separate project-donor allocation table can be added without redesigning the programme journey.

### Table 05 — Training Batches

Represents a planned training cohort at one centre under one project. It distinguishes planned intake from actual enrolment and planned dates from the actual end date.

### Table 06 — Enrolments

Connects candidates with batches. A candidate can have more than one enrolment across time. Training status, completion, dropout and employment-readiness fields belong here rather than in the candidate or placement tables.

The `attempt_number` field preserves repeated training attempts without overwriting earlier history.

### Table 07 — Training Sessions

Uses one row per session instead of Session 01–45 columns. This supports varying schedules, session types, dates, trainers and delivery outcomes.

### Table 08 — Daily Attendance

Uses one row per enrolment per training date instead of Day 1–45 columns. Attendance percentages and totals are derived from these rows rather than stored as duplicated facts.

### Table 09 — Assessments (Phase 2)

Uses one row per assessment point, domain and attempt. It supports baseline, midline, endline and future assessment formats without requiring separate score columns. This table is designed now but excluded from the initial system launch.

### Table 10 — Employers

Stores permanent employer organisation and contact details. Vacancy-specific information is not stored here.

### Table 11 — Job Opportunities

Stores individual vacancies, including role, location, openings, salary range, education requirement, disability types considered, recorded date and opportunity status.

### Table 12 — Placement Attempts

Tracks a candidate’s progress against one opportunity: attempt, interview, offer, joining and verification. It links directly to the candidate as required. `enrolment_id` remains optional so candidates can return for placement support even when the original training attempt is unavailable or not applicable.

Jobs found outside VoN should still receive an employer and opportunity record so placement history remains consistent.

### Table 13 — Placement Attempt Follow-ups

Stores dated interactions while matching candidates to jobs and progressing through interview and offer stages. It is separate from post-placement follow-up because the purpose and timing are different.

### Table 14 — Post-Placement Follow-ups

Stores one row for every retention or employment observation after verified joining. The generic `checkpoint` field supports 30-day, 60-day, 90-day, 3-month, 6-month, 12-month and 24-month rules without creating separate columns.

## 5. Main relationship rules

In the diagram, cardinality is displayed at both ends of every connector: `1` identifies the single parent record, `0..1` identifies an optional record, and `0..*` identifies zero or many child records.

| Parent | Child | Cardinality | Rule |
|---|---|---|---|
| 01 Mobilizations | 02 Candidates | 0..1 to 1 | A mobilization may result in one registered candidate |
| 02 Candidates | 06 Enrolments | 1 to many | A candidate may join more than one batch over time |
| 03 Centres | 05 Training Batches | 1 to many | A centre hosts multiple batches |
| 04 Projects | 05 Training Batches | 1 to many | A project supports multiple batches |
| 05 Training Batches | 06 Enrolments | 1 to many | A batch contains multiple candidate enrolments |
| 05 Training Batches | 07 Training Sessions | 1 to many | A batch has multiple sessions |
| 06 Enrolments | 08 Daily Attendance | 1 to many | An enrolment has multiple dated attendance records |
| 06 Enrolments | 09 Assessments | 1 to many | An enrolment can have multiple assessment results |
| 10 Employers | 11 Job Opportunities | 1 to many | An employer can open multiple opportunities |
| 02 Candidates | 12 Placement Attempts | 1 to many | A candidate can attempt multiple jobs |
| 11 Job Opportunities | 12 Placement Attempts | 1 to many | One opportunity can receive multiple candidate attempts |
| 12 Placement Attempts | 13 Placement Attempt Follow-ups | 1 to many | An attempt can have multiple pre-joining interactions |
| 12 Placement Attempts | 14 Post-Placement Follow-ups | 1 to many | A verified joining can have multiple retention observations |

## 6. Core validation rules

- Every operational record must use a stable ID; names and row numbers are never keys.
- Candidate profiles are created only after a positive registration decision.
- Phone numbers are stored as text and validated for the expected digit length.
- Disability percentage must be between 0 and 100 when provided.
- Batch start and end dates must be logically ordered.
- Planned intake and openings cannot be negative.
- Attendance must be unique for the same enrolment and date.
- Session number must be unique within a batch.
- Assessment score cannot exceed the maximum score.
- Joining cannot be marked verified without a joining date.
- Post-placement follow-ups must preserve both the due checkpoint and actual follow-up date.
- Foreign-key values must come from validated parent records; unmatched migration records remain in a separate review process.

## 7. Diagram and naming standards

- Reviewer-facing entity names do not use `core.` or other database schema prefixes.
- Each detailed entity uses the agreed two-column format: **Column name** and **Data type / key**.
- Straight relationship lines are used so reviewers can reposition and align the tables in Draw.io as needed.
- Cardinality labels are included on each relationship.
- Colours distinguish person/outreach, reference, training, employment activity, employment outcome and Phase 2 entities.
- The database schema decision is deferred to implementation; the business model remains independent of that technical choice.

## 8. Review confirmations requested

1. Confirm whether the three call-response fields are sufficient for launch or whether unlimited dated mobilization contacts will be needed later.
2. Confirm that assessments remain excluded from the initial launch.
3. Confirm the follow-up checkpoints VoN will use operationally; the model supports all currently discussed intervals.
4. Confirm that every external/direct job will be represented through an employer and job-opportunity record.
5. Confirm whether one project has only one donor for the current launch.

