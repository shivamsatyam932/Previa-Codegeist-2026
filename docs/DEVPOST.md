# Devpost submission draft — Previa

**Project name:** Previa — Release Rehearsal Studio
**Tagline:** Rehearse complex software releases, discover a compatible path, and validate recovery before shipping.
**Category:** Apps for Software Teams
**Built with:** Atlassian Forge, Jira Cloud REST API v3, Forge KVS, JavaScript, esbuild, CSS, HTML, deterministic state-space search.

## Inspiration
A release can appear ready in a ticket board while its individual service upgrades are mutually incompatible. When two teams change both sides of an API, neither team may be able to deploy first. Static dependency graphs and single-version compatibility checks help identify dependencies, but a team still needs a sequence of compatible intermediate states, an explicit bridge, and a recovery route.

## What it does
Previa lets teams declare versioned API contracts and evidence gates, calculate a compatible sequence of service upgrades, compare direct and bridge-enabled strategies, inspect rejected intermediate transitions, and rehearse recovery from every checkpoint. When a simple deadlock can be resolved by a hypothetical dual-contract version, the app exposes the exact proposed tokens rather than pretending it verified the implementation. Teams can link status evidence from Jira and choose to publish a reviewed plan as an issue comment only after a current server-side evidence check.

## How it was built
A bounded version-vector state-space model evaluates explicit provider and consumer constraints. A priority-queue search selects a minimum-stage or minimum-serial-duration strategy, while a reverse search rehearses modeled recovery. Jira project issue data is imported as the signed-in user. User-specific models and snapshots are stored in Forge KVS; publishing revalidates the model and current issue evidence before writing a Jira comment. The warm enterprise interface offers 30 connected views, a contextual inspector, isolated demonstration and company workspaces, guided onboarding, and no-code identity and model editing.

## AI-assisted development disclosure
The entrant selected and directed the project requirements and visual design, using ChatGPT extensively to help generate, test and refine the implementation. Personal review and live integration claims must reflect the work actually completed.

## Challenges
We distinguished declared compatibility assumptions from Jira workflow facts. We also separated hypothetical compatibility bridges from actual contract evidence, avoided false confidence when no path exists, and made rollback limitations explicit.

## What is next
Add automated contract-test verification import, more detailed rolling traffic and schema-migration constraints, shared workspace collaboration, and richer operations-tool integrations.

## Submission checklist
- [ ] Authenticate to Forge and register app with own Atlassian account.
- [ ] Run `npm ci`, `npm run check`, `forge lint`, deploy development and install on Jira test site.
- [ ] Create a real test project and a test issue, import evidence, edit model, publish a confirmed test comment, reload and check storage.
- [ ] Deploy production, enable sharing and copy real working installation URL.
- [ ] Record actual working application footage and speak the demo narration in English.
- [ ] Upload public YouTube video shorter than five minutes. Use original or licensed assets and audio.
- [ ] Provide the genuine Forge installation link, video link and detailed judge testing steps from README.md.
- [ ] Optionally publish source code to a personal GitHub repository. Do not include token or private Jira information.
- [ ] Check final Devpost rules and required fields before pressing submit. Do not claim unverified tests or unimplemented integrations.

Official competition: https://codegeist2026.devpost.com/
Rules: https://codegeist2026.devpost.com/rules
Submission deadline listed by organizer: December 22, 2026, 12:00 noon Pacific / December 23, 2026, 1:30 AM IST. Recheck organizer page for changes.
