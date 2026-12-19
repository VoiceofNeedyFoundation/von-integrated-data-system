# UI fixes review

Source: `docs/ui-spec.md`, identical to the uploaded Voice-of-Needy-IDS-UI-fixes.md. This branch is stacked on the Supabase auth shell (#8). Fictional seed records, SQL, KPI formulas and operational date/readiness rules are preserved.

## Phase checks

| Phase | Changed files | How to review |
| --- | --- | --- |
| 1: Shell | `src/main.tsx`, `src/style.css`, `src/i18n.tsx` | Scroll Overview: the filter/profile header stays visible, only non-default filters have chips, Assessment has a non-interactive Coming soon tag, and the four profile cards follow Candidate journey without an accordion. Cards use a 16px grid gap; profile cards have equal heights. Section headings match navigation. |
| 2: Tables | `src/components.tsx`, `src/mobilisation-tables.tsx`, `src/records.tsx`, `src/main.tsx`, styles/translations | In 2.10, use its single search/Mobiliser/Month/Status toolbar, Add candidate primary, More actions import and quiet export. Registration is a row action for ready candidates. Page size can be changed; numeric values align right. Scroll tables horizontally: candidate name and Edit stay visible. Default statuses are quiet. Target percentages sit beside the bars; months beyond the fictional data snapshot show dashes. |
| 3: Filters | shared table, records, mobilisation tables, main, translations | Financial year and Centre are the only global filters. Batch/Project filters live in relevant tables and cannot filter charts/KPIs. Centre changes restrict available batches and clear invalid local choices. The clock button opens one Activity log workspace, containing the audit date/type controls formerly repeated beneath pages. The role preview is marked demo-only. |
| 4: Forms | shared components, `src/record-lookup.tsx`, actions, mobilisation register/tables, attendance/employer forms, `src/workflow-operations.ts`, `src/batch-display.ts`, styles/translations | Open Add/Edit, import, registration, batch, session completion, attendance, enrollment, readiness, placement, follow-up and employer forms. Record pickers are searchable and keyboard-operable. Existing identity details are read-only in registration; genuinely missing imported details remain collectable using the existing required fields. Readiness identity remains read-only. Drawers sit right on desktop and fill the phone screen; edited forms ask before closing. Add/Edit share the basic mobilisation fields; contact/document work has its own titled section. Edits to an already-registered candidate's outreach identity preserve their separate registration identity. Create batch previews an automatic ID; existing batch IDs are retained and shown in the legacy column. |
| 5: Charts | shared components, main, `src/chart-style.ts`, styles/translations | Overview 1.10 has a takeaway, provisional-current-month note, patterned darker series, final-bar labels and a View as table/chart toggle. Mobile shows one selectable series. Weekly attendance uses dashed lines and end labels, preserving gaps. The employer KPI caption counts employers. Untracked KPIs say Not tracked yet. |
| 6: Mobile | styles and the shared lookup/drawer/table controls | Check all six enabled demo pages at 360/390px and 1440px in English and Kannada. Both global filters occupy one compact row below the menu/profile row on phones. Tables scroll internally, long names stay frozen, forms fill the screen and touch controls are at least 44px high. |

## Validation

- `pnpm install --frozen-lockfile`: passed; dependencies and lockfile unchanged.
- `pnpm typecheck`: passed.
- `pnpm test`: 34 passed, 0 failed. Five added tests cover chart contrast, recorded/missing registration identity, outreach edit persistence without altering a registered identity, and centre/month batch ID generation without changing legacy IDs.
- `pnpm build`: passed.
- `pnpm lint`: unavailable; the repository has no lint command (`Command "lint" not found`).
- Headless Chromium: all six enabled pages in English/Kannada at 360, 390 and 1440px; no page-level overflow or runtime errors.
- Form interaction checks at 390/1440px: one table search and primary action, page-size switching, import template inside import, dirty/pristine close behavior, long record lists use search, and forms fit their viewport.
- Fictional candidate add/edit persisted across reload; batch creation used the generated ID and persisted across reload. New future batches retain the existing mockup snapshot-date scoping behavior.
- Fictional mocked Supabase Auth checks still pass at 390/1440px: session gate, sign-in failure, session restoration/expiry, all five roles editable, sign-out and disabled routes. No live Auth/database requests were used.
- Series base fills meet 3:1 contrast against white, with patterns/dashes as an independent cue. No claim of a formal colour-vision certification.

## Decisions and limits

1. **Pending workflow decision:** The UI document calls registration a batch-assignment step. The existing approved implementation and tests deliberately separate registration from enrollment. This branch preserves that separation; it does not silently enroll anyone or add a non-functional batch picker to registration. Combining those actions needs a decision and a separately tested workflow change. Registration still benefits from row actions, sections, searchable selection and prefilled identity.
2. Provisional demo centre codes BLRN/HSG/MYS/HBL match the already-approved schema/export notes (`docs/data-model/slice1.md`). VoN confirmation is still required before a real launch. New browser-demo IDs are generated inside the existing serialized workflow save; the preview can change if another save takes a number. Connected IDs must use the existing database function when the write path is implemented.
3. Existing fictional records and their legacy batch IDs are not renamed. Friendly batch labels are used in batch/attendance pickers and the batch table.
4. Supabase read/write integration (step e) is still pending. Paging and record searching remain client-side for the existing browser demo. This UI-only change does not pretend to implement database pagination, server lookup endpoints or pre-aggregated summaries. The future connected read path should return paged detail and FY/centre summaries, with project as an additional chart dimension where needed.
5. No database, production setting or deployment was changed manually. No UI library or dependency was added. Existing untracked `docs/smoke-test.md` is excluded.
