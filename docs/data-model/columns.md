# Draw.io column and relationship transcription

Source — `docs/data-model/01_VoN_Complete_Data_Model.drawio`. Column names, type/key strings and connector labels are transcribed from the XML cell HTML. Relationships are listed separately for each page. Empty connector text is shown as an empty cell.

## 01. Candidates

Source page `Detailed Entity Model`, cell `candidates`.

| Column name | Data type / key |
|---|---|
| candidate_id | TEXT · PK |
| full_name | TEXT |
| gender | TEXT · nullable |
| date_of_birth | DATE · nullable |
| mobile_number | TEXT · nullable |
| email | TEXT · nullable |
| disability_type | TEXT · nullable |
| disability_percentage | NUMERIC · nullable |
| address | TEXT · nullable |
| district | TEXT · nullable |
| state | TEXT · nullable |
| pin_code | TEXT · nullable |
| education | TEXT · nullable |
| family_income | NUMERIC · nullable |
| guardian_name | TEXT · nullable |
| target_mobilization_month | TEXT / DATE |
| mobilization_start_date | DATE · nullable |
| mobilization_end_date | DATE · nullable |
| mobilizer_user_id | UUID · FK → auth.users.id |
| registration_source | TEXT · nullable |
| mobilization_followup_1_response | TEXT · nullable |
| mobilization_followup_2_response | TEXT · nullable |
| mobilization_followup_3_response | TEXT · nullable |
| initial_registration_decision | TEXT |
| created_at | TIMESTAMPTZ |

## 02. Centres

Source page `Detailed Entity Model`, cell `centres`.

| Column name | Data type / key |
|---|---|
| centre_id | TEXT · PK |
| centre_name | TEXT |
| location | TEXT |
| accommodation_capacity | INTEGER · nullable |
| team_member_count | INTEGER · nullable |
| primary_trainer_user_id | UUID · FK → auth.users.id |
| co_trainer_user_id | UUID · FK → auth.users.id · nullable |
| active | BOOLEAN |

## 03. Projects

Source page `Detailed Entity Model`, cell `projects`.

| Column name | Data type / key |
|---|---|
| project_id | TEXT · PK |
| project_name | TEXT |
| donor_name | TEXT |
| start_date | DATE · nullable |
| end_date | DATE · nullable |
| active | BOOLEAN |

## 04. Training Batches

Source page `Detailed Entity Model`, cell `batches`.

| Column name | Data type / key |
|---|---|
| batch_id | TEXT · PK |
| project_id | TEXT · FK |
| centre_id | TEXT · FK |
| financial_year | TEXT |
| planned_start_date | DATE |
| planned_end_date | DATE |
| actual_start_date | DATE · nullable |
| actual_end_date | DATE · nullable |
| planned_intake | INTEGER |
| batch_status | TEXT |
| trainer_user_id | UUID · FK → auth.users.id |
| created_at | TIMESTAMPTZ |

## 05. Registrations

Source page `Detailed Entity Model`, cell `enrolments`.

| Column name | Data type / key |
|---|---|
| registration_id | TEXT · PK |
| candidate_id | TEXT · FK |
| batch_id | TEXT · FK |
| registered_by_user_id | UUID · FK → auth.users.id · nullable |
| attempt_number | INTEGER |
| registration_date | DATE |
| registration_status | TEXT |
| completion_date | DATE · nullable |
| dropout_date | DATE · nullable |
| dropout_reason | TEXT · nullable |
| profile_developed | BOOLEAN |
| resume_ready | BOOLEAN |
| interview_preparation_completed | BOOLEAN |
| employment_readiness_coordinator_user_id | UUID · FK → auth.users.id · nullable |
| created_at | TIMESTAMPTZ |

## 07. Training Sessions

Source page `Detailed Entity Model`, cell `sessions`.

| Column name | Data type / key |
|---|---|
| session_id | TEXT · PK |
| batch_id | TEXT · FK |
| module_id | TEXT · FK |
| session_number | INTEGER |
| session_date | DATE |
| session_type | TEXT |
| topic | TEXT |
| planned_status | TEXT |
| delivery_status | TEXT |
| trainer_user_id | UUID · FK → auth.users.id · nullable |
| evidence_url | TEXT · nullable |
| notes | TEXT · nullable |

## 08. Daily Attendance

Source page `Detailed Entity Model`, cell `attendance`.

| Column name | Data type / key |
|---|---|
| attendance_id | TEXT · PK |
| registration_id | TEXT · FK |
| attendance_date | DATE |
| training_day_number | INTEGER |
| attendance_status | TEXT |
| recorded_by_user_id | UUID · FK → auth.users.id |
| notes | TEXT · nullable |
| recorded_at | TIMESTAMPTZ |

## 09. Assessments · PHASE 2

Source page `Detailed Entity Model`, cell `assessments`.

| Column name | Data type / key |
|---|---|
| assessment_id | TEXT · PK |
| registration_id | TEXT · FK |
| module_id | TEXT · FK |
| assessment_point | TEXT · Baseline / Inline |
| attempt_number | INTEGER |
| score | NUMERIC |
| maximum_score | NUMERIC |
| assessment_date | DATE |
| assessed_by_user_id | UUID · FK → auth.users.id |
| evidence_url | TEXT · nullable |
| created_at | TIMESTAMPTZ |

## 10. Employers

Source page `Detailed Entity Model`, cell `employers`.

| Column name | Data type / key |
|---|---|
| employer_id | TEXT · PK |
| employer_name | TEXT |
| location | TEXT · nullable |
| contact_person | TEXT · nullable |
| contact_number | TEXT · nullable |
| email | TEXT · nullable |
| sector | TEXT · nullable |
| placement_coordinator_user_id | UUID · FK → auth.users.id · nullable |
| disability_types_considered | TEXT[] · nullable |
| last_contact_date | DATE · nullable |
| notes | TEXT · nullable |
| active | BOOLEAN |

## 11. Job Opportunities

Source page `Detailed Entity Model`, cell `opportunities`.

| Column name | Data type / key |
|---|---|
| opportunity_id | TEXT · PK |
| employer_id | TEXT · FK |
| placement_coordinator_user_id | UUID · FK → auth.users.id · nullable |
| job_role | TEXT |
| sector | TEXT · nullable |
| location | TEXT · nullable |
| openings | INTEGER |
| salary_min | NUMERIC · nullable |
| salary_max | NUMERIC · nullable |
| education_required | TEXT · nullable |
| disability_types_considered | TEXT[] · nullable |
| recorded_date | DATE |
| opportunity_status | TEXT |
| notes | TEXT · nullable |

## 12. Placement Attempts

Source page `Detailed Entity Model`, cell `placement_attempts`.

| Column name | Data type / key |
|---|---|
| placement_attempt_id | TEXT · PK |
| candidate_id | TEXT · FK |
| opportunity_id | TEXT · FK · nullable |
| placement_coordinator_user_id | UUID · FK → auth.users.id · nullable |
| attempt_number | INTEGER |
| attempt_date | DATE |
| attempt_result | TEXT |
| interview_date | DATE · nullable |
| offer_date | DATE · nullable |
| joining_date | DATE · nullable |
| monthly_salary | NUMERIC · nullable |
| rejection_reason | TEXT · nullable |
| next_action | TEXT · nullable |
| next_followup_date | DATE · nullable |
| notes | TEXT · nullable |
| offer_letter_url | TEXT · nullable |
| joining_verified | BOOLEAN |
| verified_at | TIMESTAMPTZ · nullable |

## 06. Modules

Source page `Detailed Entity Model`, cell `modules`.

| Column name | Data type / key |
|---|---|
| module_id | TEXT · PK |
| module_name | TEXT |
| module_sequence | INTEGER · nullable |
| description | TEXT · nullable |
| is_active | BOOLEAN |
| created_at | TIMESTAMPTZ |

## 13. Post-Placement Follow-ups

Source page `Detailed Entity Model`, cell `post_followups`.

| Column name | Data type / key |
|---|---|
| post_followup_id | TEXT · PK |
| placement_attempt_id | TEXT · FK |
| placement_coordinator_user_id | UUID · FK → auth.users.id |
| checkpoint_month | INTEGER · 1 / 3 / 6 / 12 / 24 |
| due_date | DATE |
| followup_date | DATE · nullable |
| employment_status | TEXT |
| current_employer_id | TEXT · FK · nullable |
| current_job_role | TEXT · nullable |
| monthly_salary | NUMERIC · nullable |
| deployment_location | TEXT · nullable |
| reason_for_leaving | TEXT · nullable |
| evidence_url | TEXT · nullable |
| verification_status | TEXT |
| notes | TEXT · nullable |

## 14. Dropdown Options

Source page `Dropdown and Lookup Configuration`, cell `dropdown_options`.

| Column name | Data type / key |
|---|---|
| option_id | UUID · PK · default gen_random_uuid() |
| category | TEXT · NOT NULL |
| option_value | TEXT · NOT NULL |
| display_label | TEXT · NOT NULL |
| display_order | INTEGER · NOT NULL · default 0 |
| is_active | BOOLEAN · NOT NULL · default TRUE |
| created_at | TIMESTAMPTZ · default now() |
| updated_at | TIMESTAMPTZ · default now() |

Constraints: UNIQUE (category, option_value)

Recommended index: (category, is_active, display_order)

## Relationships

### Programme Journey

| Connector cell | Source | Target | Connector text | Cardinality label |
|---|---|---|---|---|
| nK9EXsrI1Fp5wSj3FIeb-3 | 07. Training Sessions | 08. Daily Attendance |  | 1 to many |
| e2 | 02. Centres | 04. Training Batches |  | 1 to many |
| e3 | 03. Projects | 04. Training Batches |  | 1 to many |
| e4 | 01. Candidates | 05. Registrations |  | 1 to many |
| e5 | 04. Training Batches | 05. Registrations |  | 1 to many |
| e6 | 04. Training Batches | 07. Training Sessions |  | 1 to many |
| e7 | 05. Registrations | 08. Daily Attendance |  | 1 to many |
| e8 | 05. Registrations | 09. Assessments — Phase 2 |  | 1 to many |
| e9 | 10. Employers | 11. Job Opportunities |  | 1 to many |
| e10 | 11. Job Opportunities | 12. Placement Attempts |  | 1 to many |
| e11 | 01. Candidates | 12. Placement Attempts |  | 1 to many |
| e12 | 06. Modules | 07. Training Sessions |  | 1 to many |
| e13 | 12. Placement Attempts | 13. Post-Placement Follow-ups |  | 1 to many |
| e14 | 06. Modules | 09. Assessments — Phase 2 | module assessment | 1 to many |

### Detailed Entity Model

| Connector cell | Source | Target | Connector text | Cardinality label |
|---|---|---|---|---|
| ar_ePgRZoLUjxx9bFeNT-1 | 07. Training Sessions | 08. Daily Attendance |  |  |
| de2 | 02. Centres | 04. Training Batches |  | 1 to many |
| de3 | 03. Projects | 04. Training Batches |  | 1 to many |
| de4 | 01. Candidates | 05. Registrations |  | 1 to many |
| de5 | 04. Training Batches | 05. Registrations |  | 1 to many |
| de6 | 04. Training Batches | 07. Training Sessions |  | 1 to many |
| de7 | 05. Registrations | 08. Daily Attendance |  | 1 to many |
| de8 | 05. Registrations | 09. Assessments · PHASE 2 |   | 1 to many |
| de9 | 10. Employers | 11. Job Opportunities |  | 1 to many |
| de10 | 11. Job Opportunities | 12. Placement Attempts |  | 1 to many |
| de11 | 01. Candidates | 12. Placement Attempts |   | 1 to many |
| de13 | 06. Modules | 07. Training Sessions |  | 1 to many |
| de14 | 12. Placement Attempts | 13. Post-Placement Follow-ups |  | 1 to many |
| de16 | 06. Modules | 09. Assessments · PHASE 2 | module assessment | 1 to many |
