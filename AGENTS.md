# AGENTS.md

Project: Livelihood IDS for Voice of Needy Foundation.
Stack: Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui, Supabase (Postgres and Auth), Vercel.

Read before planning: docs/intent.md, docs/data-model.md, docs/ui-spec.md.

## Commands (fill in after scaffolding)

- Install: `npm install`
- Dev server: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Type check: `npx tsc --noEmit`
- Tests: `npm test`

Run lint, type check, tests and build before saying a task is done. Report what failed, not just what passed.

## How to work

- Any task touching more than three files: write a plan first and wait for approval.
- One slice per pull request, small diffs, a plain-language description of what changed and why.
- If the spec, the data model and the mockup disagree, or something is missing, state the assumption and ask. Do not guess. Anything listed under "Open questions" in docs/intent.md is not yours to decide.
- Check current documentation for Next.js, Tailwind, shadcn/ui and Supabase before using an API. Versions change quickly.

## Data and security

- Fictional data only. Never ask for, paste or store real beneficiary data.
- Use the Supabase development project only. Never connect to or assume access to production.
- Never put secrets, the service-role key or database passwords in code, prompts, commits or logs. Use environment variables. Only the public URL and anon key reach the browser.
- Schema changes go in a new file in `supabase/migrations/`. Never edit an applied migration. Update docs/data-model.md in the same pull request.
- Every table has row-level security switched on. For now, one policy per table: signed-in users can read and write; anonymous users get nothing. Do not build role-based rules yet. Keep roles in `profiles.role` so rules can be added later.
- Personal data (disability, income, identity numbers) is never logged and never put in URLs or error messages.

## UI rules

- Mobile first. Design at 360 px wide, then scale up. Touch targets at least 44 px. Forms in one column.
- Use shadcn/ui components and Tailwind design tokens. Do not hand-build a component that shadcn provides, and do not hard-code colours or spacing values.
- Spacing scale 4, 8, 16, 24, 32 px.
- One primary button per view. Filters sit inside the table card they control.
- Lists longer than about 15 options use a searchable lookup that searches on the server, never a plain dropdown.
- Tables: right-align numbers, use status pills, paginate on the server, never load every row.
- Top bar stays fixed; Financial year, Centre, language selector and profile menu share one line.
- Copy: buttons start with a verb and say what they do ("Add candidate", "Register candidate", not "Save update").
- Follow docs/ui-spec.md.

## Learnings (add a line each time you repeat a mistake)

-
