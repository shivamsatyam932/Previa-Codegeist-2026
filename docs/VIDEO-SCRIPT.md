# Demo video plan — target 3:50 (under 5 minutes)
Use an actual installed Forge app, not just the offline preview. The preview is useful for practice. Do not claim a live action until it has succeeded on your test Jira site.

## Before recording
Understand the project using BEGINNER-GUIDE.md. Describe AI-assisted development honestly if discussing authorship. Do not claim to have personally written every line or performed tests you did not conduct.

## 0:00–0:25 | Why this matters
Show the welcome screen. Point out separate company and demonstration modes, then open the demonstration dashboard and dependency map.
"Shipping a new API is easy in isolation. But when Checkout and Refunds depend on the API, changing the provider first can break both consumers. Moving a consumer first can fail too. Previa rehearses version transitions before teams coordinate their real release."

## 0:25–1:10 | The failed direct release
Select the Payments API migration example. Run rehearsal, then Direct only. Expand the failure analysis and matrix.
"These are explicit contract declarations, not AI-guessed compatibility scores. A decimal amount contract and a minor-unit contract are different. The direct strategy cannot reach the target without crossing an incompatible state."

## 1:10–1:55 | The bridge and the computed path
Select Fewest stages. Point to the bridge, consumers migrating, final provider version, and Ledger.
"Previa searches the version-state graph. When a temporary API version supports both declared contracts, customers and finance teams can move independently. Each modeled intermediate state passes the exact constraints. The list and timeline are calculated, not hardcoded. We can also compare estimated durations."

## 1:55–2:25 | Failure that really fails; recovery
Choose Coupled service deadlock. Show no compatible route; inspect hypothetical candidate in Failure analysis. Do not adopt without explaining it is a proposed assumption. Return to Payments, then show Rollback rehearsal and Recovery checkpoints.
"With no bridge the two-service release is blocked. This candidate is a new compatibility assumption the team must verify. Reverse paths are also searched at each checkpoint. We do not claim infrastructure or data recovery is guaranteed."

## 2:25–3:25 | Real Atlassian integration
Use the workspace switcher to enter your preconfigured company workspace. Show the organization identity and setup checklist, then switch to your Jira-linked scenario using actual test issue data. Import the Jira project and show issue status in Evidence library. Show the configured gate and computed sequence. Open Publish review, select the actual test issue, confirm, and publish. Open the issue in Jira and show the resulting comment. Reload the embedded app to show storage.
"Jira supplies real workflow evidence and Previa preserves explicit model constraints separately. The Forge resolver re-reads the relevant issue data as the signed-in user, rejects changed evidence and recomputes the plan before a human-approved write. This is a genuine Jira comment, not an example."

## 3:25–3:50 | End
Show current decision/history and return to overview.
"Previa turns release coordination into a reproducible rehearsal: concrete failures, compatible paths, and explicit recovery assumptions. It gives the team a shared review artifact in Jira without deploying anything automatically. Ship with confidence, based on evidence."

## Recording notes
- Use Windows Snipping Tool screen recorder, OBS or another tool you already have; no paid editor needed.
- Record 1920×1080, readable zoom, avoid personal notifications. Use the browser full screen if needed.
- Show mouse actions visibly. Avoid unlicensed soundtrack; clear narration suffices.
- Keep the video public on YouTube. Fill in actual links only after testing.
