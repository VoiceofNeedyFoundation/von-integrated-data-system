# Voice of Needy IDS: UI fixes for the front-end mockup

Scope: UI and interaction only. Do not change the fictional data, KPI definitions or wording of the metrics. Source: UI review of https://praveenagkp.github.io/Voice-of-Needy-front-end/ (all six sections, every form, mobile emulated at 390px).

## Kickoff prompt (paste this into your online coding environment, with this file attached)

```
You are improving the UI of an existing front-end mockup (Livelihood IDS for Voice of Needy Foundation). The attached file, Voice-of-Needy-IDS-UI-fixes.md, is the spec.
Work in the order of its phases. Finish and show me each phase before starting the next. The three decisions in the spec (D1 to D3) are confirmed, so build them as written.
Do not change data, metric names or definitions. Keep what the spec lists under "Keep".
If you have an ids-ui-builder skill, use it. If not, follow the principles in the spec: compact tables, one primary action per view, filters attached to what they filter, searchable lookups for long lists, forms chunked into titled single-column sections.
After each phase, list the files you changed and how to check the result.
```

## Principles to follow

1. One primary button per view or form. Secondary actions are quiet or in a menu.
2. A filter sits next to the thing it filters, and each filter appears once.
3. Use a searchable lookup (combobox) when a list can grow past about 15 items or is a set of records (candidates, employers, batches, vacancies). Keep a plain select only for short fixed lists (gender, disability type, education, centre, project).
4. Spacing comes from tokens (8/16/24px) and a container `gap`, never one-off margins.
5. Status colour is reserved for exceptions. Brand pink must not also mean "status" or "series".

## Keep (these already work)

- KPI tiles: large number plus an "x of y" context line.
- Horizontal bar lists (1.6, 1.7, 2.6, 6.7 and similar): label, bar and value on one line.
- Single-column forms with titled sections, top labels, asterisks, date pickers and the Yes/No segmented toggle.
- The collapsible left navigation and the EN / ಕನ್ನಡ toggle.

## Decisions (confirmed)

| # | Decision | Outcome |
|---|---|---|
| D1 | Overview "More candidate profile" accordion (holds only 1.8 District reach and 1.9 Education profile) | Remove the accordion. Show 1.6 Gender, 1.7 Disability, 1.8 District reach and 1.9 Education profile by default as one 2x2 "Candidate profile" band, with the same card style, equal heights and the standard gap. |
| D2 | Global filters | Two global filters only: Financial year and Centre. Project, Batch and Mobiliser become local filters inside the tables that need them (see Phase 3). |
| D3 | Batch naming | `YYYY-MM-<CENTRE CODE>-<nn>`, for example `2026-11-BLRN-01`. See "Batch naming" below. |

## Phase 1: Shell, spacing and mobile basics

1. **Sticky top bar.** The top bar is `position: static` and scrolls away, so active filters are lost. Make one sticky bar of about 56px with the filters on the left and the language toggle and user/profile button on the right, all on one line. Drop the separate "Active filters" row. Show a chip only for a non-default filter, with "Clear all".
2. **Spacing.** Give the page container a `gap` of 16px from a spacing token. Remove per-card margins. Today the accordion and 1.10 touch (0px) while other cards use 14px and 15px, and borders are 0.8px.
3. **Dead space.** Cards in the same row stretch to the taller card and leave large empty areas (5.7, 2.8/2.9, 7.9, 1.12). Align rows to content height, or pair cards of similar length.
4. **Assessment.** Add a "Coming soon" tag to the "4. Assessment" menu item. It is currently greyed with no explanation. Keep it non-interactive.
5. **Names.** Use one name and one casing per section in the nav and the page heading. Nav says "Employment Readiness" and "Placement & Retention"; the headings say "Employment readiness" and "Placement & follow-up".
6. **Overview profile band (D1).** Remove the "More candidate profile" accordion. Place 1.6, 1.7, 1.8 and 1.9 in a 2x2 grid under 1.5 Candidate journey, with equal card heights and the standard 16px gap. 1.10 then follows with the same gap.

## Phase 2: Tables and actions

1. **2.10 header.** Make "Add candidate" the single primary button. Move "Import candidates" into a menu or split button next to it. Move "Download import template" inside the import dialog. Keep a quiet "Export" icon button. Remove "Register candidate" from the header; it becomes a row action (see Phase 3).
2. **2.10 filters.** Delete the detached filter card above the table. Put one toolbar inside the table card: one search box ("Search name or ID"), then Mobiliser, Month and Status ("Status: All") dropdowns, then the buttons. Today there are two search boxes and an unlabelled "All" select, and the global bar repeats "All mobilisers".
3. **All tables.** Stop headers wrapping mid-word ("Candidat/es", "Conversio/n" in 1.5 and 2.7). Right-align numeric columns with tabular figures. Do not clip values (the "Next follow-up" column shows "Nex" and "202"). Pin the candidate name and the Edit column.
4. **2.5.** Place the % beside the bar, not on top of it. Show "–" for future months (Dec to Mar), or hide them.
5. **Status pills.** Show pills only for exceptions or states needing action. "Not ready" repeats on almost every row, so use quiet text for the default state and a colour only for the exception.
6. **Pagination.** Page counts reach 95 pages. Keep server-side paging and show a page-size selector.

## Phase 3: Filters

Current load (approximate count of filter controls per page): Overview 4; Mobilisation 13; Training 9; Employment readiness 9; Placement 11; Employers 9. Batch has 40+ options and is applied globally.

1. Global bar: Financial year and Centre only (D2). The two filters fit on one line, including on mobile.
2. Remove Project, Batch and Mobiliser from the global bar. Use them as local filters inside the tables that need them (for example Batch in the Training and Employment tables, Mobiliser in 2.10, Project where a table spans projects). Make Centre cascade into the local Batch filter. Charts that already break down by project (1.12, 6.10) need no Project filter.
3. Remove the repeated "Register date filter" and "Entry type" controls from every page. They belong to one audit or activity log view.
4. Keep one search box per table, labelled "Search name or ID". Remove duplicates.
5. The "Preview role" selector is a prototype aid. Mark it demo-only or move it into the profile menu.
6. Performance note for the build team: serve KPI tiles and charts from pre-aggregated summaries keyed by financial year x centre (x month), with project as an extra key where a chart needs it. Query batch-level and mobiliser-level detail only for paged tables.

## Phase 4: Forms

Audit of all forms found: Add candidate (5 fields), Register candidate (30 fields), Import list, Edit mobilisation record (about 17 fields), Mark session/module complete (6), Take attendance (3), Create batch (5), Update candidate readiness (17), Add Placement Record (9), Add Follow-up Record (9), Add employer (4).

1. **Two separate forms for two separate steps.**
   - **Add candidate (mobilisation).** Basic details only: name, phone, location (district), mobiliser, assigned date, plus gender, disability type and education if they are needed at this stage. Use the same field set for Add and Edit. Add currently has 5 fields while Edit has about 17.
   - **Register candidate for a batch.** Step 1: pick the candidate with a searchable lookup. Step 2: pick the batch. Step 3: batch-registration information only. Pre-fill name, gender, disability, district and contact number from the candidate record as read-only. Today the form is 30 fields in one scroll, re-asks details already captured at mobilisation, and has no batch field.
2. **Lookups instead of dropdowns.** Replace plain selects with a searchable combobox (type to filter, show name and ID) on: Candidate in Register candidate (386 options), Candidate in Add Placement Record (365), Candidate in Add Follow-up Record (114), Employer in Add Placement Record, Batch in Mark session complete and Take attendance, and Candidate in Update candidate readiness. Keep plain selects for short fixed lists.
3. **Read-only fields.** In Update candidate readiness (Edit), Candidate name, ID, Batch and Centre are editable text boxes. Make them read-only.
4. **Buttons.** Primary buttons on create forms all read "Save update". Rename them to verb plus object (see Copy). Use sentence case for form titles ("Add placement record").
5. **Drawer.** Forms open as a centred modal that hides the table, although the close button is labelled "Close drawer". Use a right-side drawer with the active row highlighted, so peers stay visible. For the 30-field registration form, use sections with a sticky footer (Cancel, primary).
6. **Unsaved changes.** Add a confirmation when closing a form with edits. Do not add it to forms with no edits.
7. Mark optional fields as "(optional)" and keep required asterisks.

## Phase 5: Charts

1. **1.10 Monthly program activity.**
   - Add a takeaway-style title and label the last bar of each series directly instead of relying on the legend.
   - Mark November as "In progress". Its missing Trained and Placed bars read as zero.
   - Fix the palette. Registered (#f75ca8) and Trained (#007ab5) are only a delta E of 4.7 apart for protan colour vision (fails the colour-blind check). Mobilised (#009fe3) and Registered are about 2.97:1 against white (below 3:1). Use a colour-blind-safe palette or add pattern fills.
   - Add a "View as table" toggle (replaces "Chart values").
   - Thin the gridlines. Keep the horizontal axis labels.
2. **3.6 Weekly attendance** has five series and gaps. Use a line chart with direct end labels.
3. Do not use pink for series, status and brand at the same time.

## Phase 6: Mobile (390px, emulated in a narrow frame)

What works: hamburger navigation, single-column KPI tiles, no page-level horizontal overflow.

1. The filter block takes about 210px of a 640px screen before the content and is not sticky. With two global filters (D2) it should fit one row: use a compact sticky bar with the two filters, or a "Filters" button that opens a bottom sheet.
2. The 2.10 table is 1298px wide inside a 320px container. Only Name, Status and Edit are visible, and the Status pill is clipped. Use a card or list layout per record (name, status, one key field) with details on tap, or a horizontal scroll with a frozen name column.
3. The four stacked full-width buttons above the table use about 200px. Use the single primary plus a menu.
4. Chart 1.10 bars become hairlines and the legend wraps. Show a simpler mobile version, for example one selectable series at a time.
5. Touch targets: 100 of 108 interactive elements were under 44px tall. Use 44px minimum for buttons, selects and row actions on touch screens.
6. Open and test each form as a full-screen sheet on mobile. This was not tested.

## Batch naming

- Current IDs (for example `BT-2611-2`) carry year and month but not the centre, so you cannot tell where a batch ran.
- Confirmed ID: `YYYY-MM-<CENTRE CODE>-<nn>` where YYYY-MM is the batch start month, the centre code is a short code from the centre master (suggested: BLRN, HSG, MYS, HBL; confirm with the team) and `nn` is a per-centre-per-month sequence (01, 02) for two batches starting in the same month.
- Show a friendly label wherever batches are listed: `Bengaluru North · Nov 2026 (01)`.
- Auto-generate the ID in "Create batch" from Centre and Start date. Show it as a read-only preview. Never ask users to type it.
- Keep the old IDs as a legacy reference column for the demo data.

## Copy

| Where | Now | Change to |
|---|---|---|
| Import button | Import mobilisation list | Import candidates |
| Template | Download monthly template | Download import template |
| Registration action | Add/Edit registration | Register candidate (row action) |
| Search | Search records… / Search candidate | Search name or ID |
| Table status select | All | Status: All |
| Create-form primary buttons | Save update | Save candidate / Register candidate / Import candidates / Save placement / Save follow-up / Save employer |
| Edit-form primary button | Save update | Save changes |
| Stage column | 1 / 2 / 3 / 4 | Stage 3 of 4, or the stage name |
| Chart table toggle | Chart values | View as table |
| Empty KPI | Data not available | Not tracked yet |
| 7.3 caption | 0 of 15 candidates | 0 of 15 employers |
| Form titles | Add Placement Record, Add Follow-up Record | Add placement record, Add follow-up record |

## Acceptance checks

- The filter and profile bar stays visible while scrolling on desktop and mobile, and holds only Financial year and Centre as filters.
- The Overview has no accordion; 1.6 to 1.9 show as a 2x2 band.
- No two cards touch. Every gap equals a spacing token.
- 2.10 shows one primary button and one toolbar inside the table card.
- Every record picker with more than about 15 options is searchable.
- Add candidate and Register candidate are separate forms. Register candidate asks only for batch-registration information.
- Batch IDs follow the agreed convention and are never typed by hand.
- Chart 1.10 passes the colour-blind and 3:1 contrast checks, or uses patterns.
