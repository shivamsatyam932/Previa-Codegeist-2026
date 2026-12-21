# Previa: learn the project before recording

## One sentence

Previa is a release rehearsal tool for software companies: it computes a sequence of connected software updates that satisfies their declared compatibility requirements and checks whether a modeled reverse path exists.

## Imagine a shopping app

Checkout takes your order, Payments handles money, Refunds gives money back, and Ledger records transactions. These are **services**, or separately maintained pieces of a larger application. A **version** is one implementation of a service. A **dependency** means one service needs another. A **contract** is the agreed behavior or data another service relies on.

In the example, the payment service currently returns a decimal amount. The newer services expect integer minor units. Changing the payment service directly breaks the modeled old consumers, while changing either consumer first breaks it against the old provider. The solution is a temporary **compatibility bridge** with both contracts, then update the consumers, then remove the old contract. Ledger can move independently. The planner actually calculates this sequence from the inputs, rather than hardcoding the order. Compatibility means that declared contract tokens match; the real implementations and conversions must be tested separately.

A **release gate** is a requirement such as “conversion tests complete” that must be satisfied before the modeled stage. A **rollback** is a possible reverse sequence back to earlier versions. Previa rehearses contractual compatibility, not real restoration of servers, backups or production data.

## Before you start

Choose Explore demonstration to practice without company data. Choose Create company workspace to input your own release. The workspace button at the top of the sidebar returns to the welcome screen. In company Settings you can change the company name, monogram, logo and colour palette without code.

## All 30 views, in plain English

| View | What it does and why a team uses it |
|---|---|
| Studio overview | Shows what is being updated, whether direct rollout is blocked and the calculated path. Start here. |
| Activity journal | Records actions and model changes so you can see what happened. |
| Release calendar | Calculates estimated start times after you enter a planned start date. |
| Release scenarios | Create, copy or delete separate versions of a proposed release. |
| Teams & ownership | Shows the team responsible for each modeled service. |
| Service catalogue | Add, edit or remove services and their current/target/bridge versions. |
| Version inventory | Shows the available stages and estimated durations. |
| Dependency map | Shows the direction of declared relationships as a visual network. |
| Dependency registry | Manage those relationships and their details. |
| Contract inventory | List what each version provides and needs. |
| Compatibility matrix | A table comparing provider and consumer versions; incompatible cells show missing tokens. |
| Scenario builder | Set up the release and model it with editable services, edges and gates. |
| Release rehearsal | Run the solver and see its result and the ordered stages. |
| Strategy comparison | Compare direct-only, fewest stages, and shortest estimated serial time. |
| Failure analysis | Review blocked transitions and possible single-service dual-contract bridge proposals. |
| Deployment sequence | Review each planned operation, time estimate and service state. |
| Readiness review | See model checks and gates before a person approves. |
| Release gates | Add rules that require particular issue statuses before a modeled stage. |
| Rollback rehearsal | Calculate a reverse compatibility path for the recommended release (not execute rollback). |
| Recovery checkpoints | Check modeled reverse routes at every point of that sequence. |
| Evidence library | See linked issue status and update metadata. Example data is labeled. |
| Approval centre | Explicitly record a human review, or jump to Jira publication. |
| Decision history | See recorded decisions and whether their model has since changed. |
| Jira issues | In the installed app, import real Jira issue evidence with signed-in permissions. Preview cannot connect. |
| Team handoffs | Group calculated steps by the responsible team, reducing coordination confusion. |
| Publish review | In live Jira, verify fresh evidence, recompute the plan and publish an approved issue comment. No production deployment. |
| Release brief | Generate a readable model report and download it. |
| Export workspace | Import or export scenario JSON, excluding live Jira snapshots. |
| Integrations | Explains Jira/Forge connections and the current runtime. |
| Settings | Manage inspector visibility, save the workspace and understand limits. |

## Learn these six things for the video

1. The real problem: software updates can be incompatible with connected services.
2. Declare a dependency and a contract. Use the matrix to explain which version pair fails.
3. Demonstrate the **Payments API migration** example. Select Direct only, then Fewest stages and explain the calculated bridge.
4. Use the **Coupled service deadlock** example. Demonstrate a genuine failure; show a suggested bridge as an assumption that needs review.
5. Open Recovery checkpoints and Team handoffs. Explain rollback compatibility and responsible teams.
6. In a real installed app, import an actual project issue, add a gate, rehearse, and explicitly publish a review comment. This is separate from the offline example. Do not claim live testing if you haven't done it.

### If a judge asks how it works technically

The engine models one state as the set of current versions of all modeled services. A search explores allowed changes one service at a time, using declared provided/required tokens and approval-gate requirements to reject invalid transitions. For each compatible path, a priority queue chooses either the minimum modeled transition count or estimated serial duration. A reverse search checks rollback. The search is bounded to eight services and three stages per service. Jira supplies issue metadata; it does not tell us whether the real API is compatible.

### Development disclosure

Be precise and honest about how the project was made. For example: “I selected the project direction, specified its functionality and design, and used ChatGPT extensively to generate, test and refine the implementation. I am learning and validating its workflows.” Only say you personally tested or deployed it after you actually have. Do not claim that the AI's code or technical implementation was independently written by you. Check the official eligibility and ownership rules, and contact the organizers if AI-assisted work raises any eligibility uncertainty.

## Judge demo: recommended order

Do not try to describe all 30 views in the video. Show one end-to-end workflow. A 3–4 minute recording is better than a rushed tour of every page. Follow VIDEO-SCRIPT.md, README.md and DEVPOST.md for the actual required steps.
