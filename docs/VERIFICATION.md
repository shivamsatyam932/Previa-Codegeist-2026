# Verification record — Previa 1.2.0
20 December 2026. Renamed and extended from BeforeShip 1.1.0.

| Check | Actual result |
|---|---|
| Node automated tests | 26 passed, 0 failed; includes compatibility, deadlock, rollback, model validation, example/company isolation, and mocked resolver integration/storage |
| Forge Custom UI and standalone HTML | Successfully bundled with esbuild |
| Local Forge manifest schema check | Passed with @forge/manifest 13.11.0; no errors |
| Local Chromium smoke | All 30 views, sidebar scroll retained, Guide, strategy switching, explicit bridge edit, evidence changes, review record/reload, graph and mobile |
| Extended local Chromium | Create/edit/remove entities, calendar, handoffs, recovery inspector, export/import, preferences, search, proposed bridge, review change detection and disabled demo Jira imports |
| Company onboarding smoke | First-run creation from real user-input fields; demo separated; company-only export, palette/identity changes, local photo/logo upload, persistence, responsive welcome screen; no JS errors |
| Authenticated Forge lint, deployment, production distribution and actual Jira import/publication | Not performed; requires the entrant's Atlassian developer account, real app ID and test Jira site |
| Devpost / YouTube | Not submitted; drafts and video script supplied |

Model-compatible paths satisfy declared constraints only. No real deployment, production security audit or runtime contract verification is claimed. Company workspaces are private per signed-in user per installation. See README.md and docs/SUBMISSION-STEPS.md before recording or sharing.

## Previa branding revision
25 dependency-free tests passed on Node 22.16.0. The resolver test and full rebuild were not rerun because esbuild is unavailable in this environment. Browser file navigation was blocked by environment policy. Existing built assets were updated directly alongside source. Legacy storage keys are intentionally retained. Live Forge deployment remains pending.
