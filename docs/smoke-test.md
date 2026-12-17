# Connection smoke test

Date: 2026-12-17 (UTC)

| Step | Result | Evidence | What a person must do |
|---|---|---|---|
| 1. Environment | PASS | Codex Cloud, Linux 6.18.64 x86_64, Node v24.22.3, npm 11.19.1; registry.npmjs.org HTTP 200. | None. |
| 2. Repository | PASS | Started on work; default main. Created smoke-test/2026-12-17. AGENTS.md absent. docs/ contains the Draw.io model and review guide. | Add AGENTS.md when development commands are established. |
| 3. Install / lint / type check / build | N/A | N/A, no app yet. package.json absent. | Provide the application when implementation starts. |
| 4. Branch / commit / PR | PASS | Branch smoke-test/2026-12-17 committed and pushed; PR #3 opened: https://github.com/VoiceofNeedyFoundation/von-integrated-data-system/pull/3. | Review the smoke-test PR. |
| 5. Vercel preview | PASS | Commit 854d01e has successful Vercel and Vercel Preview Comments checks. Preview: https://von-integrated-data-system-git-sm-095427-voiceofneedyfoundation.vercel.app | Open the preview and confirm it loads; browser behavior was not tested. |
| 6. Supabase environment | FAIL | NEXT_PUBLIC_SUPABASE_URL=no; NEXT_PUBLIC_SUPABASE_ANON_KEY=no; SUPABASE_URL=no; SUPABASE_ANON_KEY=no. No variable name contains service_role (case insensitive). | Configure a verified DEVELOPMENT project URL and public anon key. |
| 7. Supabase MCP | CANNOT CHECK | MCP is supported by this Cloud surface. Exposed MCP namespace is codex_apps (Cloud Environment, Cloud Environment Onboarding, Codex Goals). No Supabase MCP tools; scope/read-only status and tables unverified. | Connect a read-only Supabase MCP scoped to DEVELOPMENT. |
| 8. Vercel MCP | CANNOT CHECK | No Vercel MCP tools are exposed; project visibility cannot be checked through MCP. | Connect Vercel MCP scoped to the Voice of Needy project. |
| 9. Migration path | FAIL | supabase/migrations/ absent; Supabase CLI absent; repository contains no migration runner. | A person is expected to apply reviewed migrations through the CLI in an approved development environment. |

Risks and limits

- Pushing the requested report triggered the configured automatic Vercel preview deployment.
- Supabase development scope cannot be verified from the available MCP tools or project URL variables.
- GitHub reports admin, maintain, push, pull and triage access on this repository, broader than this smoke test needs.
- No service_role variable names were found. Secret values were not output.
- Initial runtime error: Selected environment `ccarenv_b64_Y2NhcmVudl9jNTAxYzY2NjVlOTQ4MTkxYTg0ODJjYmQyYTMwNDZlZA` is unavailable. One retry succeeded.

Recommendation: Codex writes code and SQL while a person applies migrations to DEVELOPMENT and checks previews.

