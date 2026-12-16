# Voice of Needy Integrated Data System

Integrated Data Management and Analytics System for Voice of Needy Foundation.

## Data model review package

Review the files in this order:

1. [Editable data model on Google Drive](https://drive.google.com/file/d/1mcsR1orR3E8hCFJ-W36eSEWbwfhbUXsG/view?usp=sharing) — the review master containing Programme Journey, Detailed Entity Model, and Dropdown and Lookup Configuration tabs.
2. [Data Model Review Guide](docs/data-model/02_VoN_Data_Model_Review_Guide.md) — table descriptions, hierarchy, staff mappings, relationships, validation rules and confirmed decisions.

The editable file is stored in the [Voice of Needy project folder](https://drive.google.com/drive/u/0/folders/1LBs3yB2SPc4g9qvxOOrUnLO7lm03_K3r). Share the Google Drive link for review rather than an app.diagrams.net link.

A synchronized repository copy is available at [Complete Data Model](docs/data-model/01_VoN_Complete_Data_Model.drawio).

The current model contains 13 VoN operational tables plus one internal `dropdown_options` configuration table. No separate staff, role, staff-assignment, lookup-category or lookup-value tables are added. Staff fields map directly to the existing Supabase user/authentication source. Assessments remains planned for Phase 2.
