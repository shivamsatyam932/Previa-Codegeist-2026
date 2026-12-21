# Previa — Release Rehearsal Studio

**Codegeist 2026 · Apps for Software Teams**

Demo: https://youtu.be/0hidG52Isks

Entrant: Satyam Shivam Sundaram. Developed with AI assistance; the release planner itself uses deterministic constraint reasoning.

Previa makes cross-service release coordination inspectable. It searches version combinations for a compatible serial rollout, identifies counterexamples, finds modeled temporary bridges, rehearses reverse paths, and links an explicit human review to Jira issue evidence.

## Start immediately (no account or install)

Open **Previa.html** in Brave, Chrome or Edge. This is a self-contained offline preview with a first-run workspace choice, four isolated fictional scenarios, and a separate company workspace. The model editor, exact solver, matrix, graphs, scenario comparison, journal, and exports work locally. Jira networking is disabled in this preview. No external JS, font requests, paid AI APIs, or service credentials are needed.

Use the **Guide** button inside the app or read docs/BEGINNER-GUIDE.md for plain-language explanations of every view. The sidebar retains its scroll position when switching views.

### Three-minute walkthrough

1. Choose **Explore demonstration**, then keep **Payments API migration** selected. Click **Run rehearsal**. Five transitions are computed: the provider bridge, both migrating consumers, final payment version, and the independent ledger transition; the exact order of independent actions may vary.
2. Select **Direct only**. See missing contract tokens and blocked transitions. Select **Fewest stages** again.
3. Open **Compatibility matrix** and **Dependency map** to inspect the declared relationships.
4. Open **Rollback rehearsal** and **Recovery checkpoints**: reverse routes are calculated for the final and every earlier checkpoint of the recommended plan.
5. Choose **Coupled service deadlock** in the scenario selector. The planner finds no permitted path. Under **Failure analysis**, inspect the hypothetical dual-contract bridge candidate. After reviewing the explicit assumptions, adopt it into the model, or instead use Service catalogue → Edit → Include a temporary compatibility stage and enter its verified tokens. Rehearse again.
6. Choose **Approval held**. The gate is blocked by an example issue. Change its simulated status in Evidence library and rerun. The manual example change has no effect on Jira.
7. In **Approval centre**, record a reviewed model decision. Edit a constraint and inspect the decision history's revision warning.

## Company workspace: no source-code edits
- On the first screen, choose **Create company workspace**. Enter your company, monogram, release, first service, versions and estimated durations. No example cases, issue data or fictional teams are copied.
- The company setup checklist helps you add dependencies, evidence and gates. Use Service catalogue to edit real owners and versions, Dependency registry to edit verified contracts, and Release gates to configure evidence.
- In Settings → Edit company identity, change the company name, monogram, small local logo or palette (chocolate/cream, forest/ivory, terracotta/sand). The sidebar workspace button switches between the isolated company workspace and demonstration.
- Exports include only the active workspace and its own journal; live issue snapshots are never exported. Import validates the source and replaces only the matching workspace following confirmation.
- Forge storage is private to each signed-in Jira user and installation. Jira permissions govern issue access and commenting; this is not a shared company database or a custom access-control system. Team ownership fields are planning labels, not permissions.
- Until the team declares its actual contracts, the computed path is preliminary. Previa does not discover runtime topology automatically or verify implementation compatibility.

## Deploy the real Jira app (Windows)

The submitted application was registered and deployed to Atlassian Forge, and its development installation was tested on a real Jira Cloud site with synthetic test issues. A production deployment and sharing link were also prepared; an independent production installation has not been verified. This repository is the saved source package, with the all-zero ID in manifest.yml intentionally retained as a placeholder so that other developers can register their own Forge application. It may differ from locally updated dependencies in the deployed copy. The steps below are for developers who want to register their own app.

### Prerequisites
- Atlassian account, Jira Cloud test site and site administrator role or appropriate installation permission. A development site can be created using Atlassian's developer resources.
- Node.js 22 LTS (or a currently supported Forge CLI version). npm.
- Atlassian API token for the CLI (do not put the token into this repository, a screenshot, or a chat).
- An eligible Developer Space if your Forge registration requires one. Review current Atlassian account/plan/quota requirements. No paid third-party API is required; Atlassian may have its own usage or account constraints.

Official setup: https://developer.atlassian.com/platform/forge/getting-started/

Use PowerShell or Command Prompt inside the extracted Previa folder:

```powershell
npm ci
npm run check
npm install -g @forge/cli
forge --version
forge login
forge register
forge lint
forge deploy
forge install
```

When prompted, name the app Previa, select your Developer Space if required, select Jira and choose your own test-site URL. Registration replaces the placeholder app ID with your real ID. Never reuse another person's app ID. If registration prompts for an app name or flags, follow the current CLI prompts or `forge register --help`.

Open the Jira project page and find **Previa** in project navigation (possibly under Apps or the overflow menu). Approve the requested Jira scopes.

### Real Jira judge workflow
1. In the installed application, choose **Connect Jira project** on the welcome screen, create your company workspace with your own values, then open **Jira issues**. Enter a Jira project key (e.g. your own test project). Click **Import issue evidence**. The resolver uses asUser Jira enhanced JQL search to read up to 50 recently updated issues. The UI labels truncation. There is no automatic conversion of Jira issue links to service dependencies.
2. Create a test project with at least one issue, set its status to your chosen gate's expected status. Create a **Jira-linked model** using the "Create live scenario" button. Enter the actual release name and first service, versions, owner and durations. Alternatively, use **Link current scenario to Jira** to keep an existing manual model.
3. Add a second service, enter old/target version durations and optional bridge, then create an edge with stage-by-stage explicit contract token lists. Set a gate on a non-baseline stage referencing the imported issue key, with the actual required status. E.g. Provider offers v1 `session.v1`, bridge `session.v1, session.v2`, target `session.v2`; consumer old requires `session.v1`, target requires `session.v2`.
4. Run rehearsal, observe a compatible route, inspect evidence. Go to **Publish review**, select an imported target issue, review the text, and check the authorization checkbox.
5. On publication the server validates the model, verifies the destination and all gate issue keys are present in the trusted snapshot, re-fetches their current Jira issue metadata using your permissions, rejects changed/missing evidence, and recomputes the selected plan. Only then does it POST an Atlassian Document Format comment. Open the issue in Jira to verify its actual comment. A subsequent publication may require re-importing the snapshot because adding the comment updates issue metadata.
6. Reload the project page and confirm that your scenarios and journal are restored from Forge KVS. If storage or Jira authentication fails, the UI displays an error. Publication is never an automatic deployment or issue transition.

If you update scopes after installation, deploy again and use `forge install --upgrade`; follow CLI prompts. No production code is executed or deployed by Previa itself.

### Generate the required installation link
Once development testing succeeds:

```powershell
forge deploy -e production
```

Open the Atlassian Developer Console (https://developer.atlassian.com/console/myapps/) → your app → Distribution → select external **Sharing** (not Sharing within organization), select Jira Cloud, save and copy the resulting installation link. Test the link with a permitted separate test installation and verify the app works as shown. Exact console labels may vary. Use this genuine link for Devpost, not a fictitious URL. See https://developer.atlassian.com/platform/forge/distribute-your-apps/

## Technical design

```text
Forge project page / Custom UI
  app.mjs: 30 reactive views, editor, graph, evidence UI, preview/export
  engine.mjs: pure compatibility state search and reverse rehearsal
     |
  @forge/bridge.invoke
     |
  index.js: Forge Resolver (load, save, importJira, publish)
     + @forge/kvs: user-scoped workspace & trusted Jira snapshot
     + api.asUser().requestJira: issue search / read / authorized comment
     + workspace.mjs: validation, freshness, deterministic publish check
```

### The state model
- Each service has 2 or 3 ordered stages: baseline, optional compatibility stage, target.
- A relationship maps each provider stage to a capability-token list and each consumer stage to required tokens. A state is compatible exactly when every declared edge's required tokens are present in its provider's offers. Empty lists deliberately mean none, not unknown. Missing entries are rejected.
- State-space vertices are version vectors. Each forward edge advances exactly one service to a later stage. Validate both endpoints so old/new instances of that single changing service are compatible with the stable peers. A stage may have required Jira issue status gates. Gates reject missing or unmatched evidence.
- A priority-queue search computes the minimum number of steps, or the minimum serial duration among allowed modeled paths. Direct-only search excludes bridges. It explores reachable states, with at most 8 services × 3 stages (3^8 = 6,561 states), 32 edges, 24 gates. It returns concrete rejected transition witnesses, not fake probabilities.
- A hypothetical candidate synthesizer tries one dual-contract bridge on a two-stage provider. It proposes the union of old/target offers and a conservative union of requirements, with explicit 12-minute placeholder duration. It tests this speculative model and presents only compatible candidates. This is **not** automatic semantic conversion or empirical proof. Review each proposed token and estimate manually before adoption. It cannot derive arbitrary multistage solutions.
- Reverse rehearsal searches decreasing version vectors from the recommended endpoint and each checkpoint. Forward approval gates do not apply in the reverse simulation; restoring builds and data remains a separate operational requirement. There is no automatic rollback execution.
- The journal records review revision fingerprints (non-cryptographic local change detection). A changed model, strategy, or referenced evidence revision flags the earlier review as needing re-review. Publication independently revalidates live evidence and search; the fingerprint is not an authorization credential or signature.
- Jira issue data and compatibility assumptions remain separate. Jira status is evidence of workflow, not verification of a runtime contract. A release can only be called model-compatible, never guaranteed safe in production.

### Data and permissions
- `read:jira-work`: issue search/reads, using the signed-in user's access.
- `write:jira-work`: explicit comment after human confirmation only.
- `storage:app`: workspace and last issue snapshot in installation-scoped Forge KVS. Keys additionally hash the account ID, isolating private workspaces. The app is not a cross-user shared database yet.
- Inline CSS styling is allowed for the local timeline visualization; no external egress domains are declared.
- Standalone preview uses local browser storage. Forge uses KVS and does not copy live snapshots into browser local storage. Exported JSON can contain manually entered service names and contract tokens; sanitize before sharing.
- Issues are read through the official Jira REST v3 API under asUser(), not scraped; only the needed issue metadata is retained. No passwords, credentials or private tokens are in source.
- Comment publication is not transactional with Jira; an external issue could change after the freshness read. Check Jira before retrying an ambiguous write. The app does not guarantee exactly-once writes.
- Model inputs are explicit, not runtime introspection; parallel deployment, dynamic traffic, transient failures, schema transformations, database migration, latency, security and production incidents are out of scope.

### Source layout
- `src/engine.mjs`: independent planner and candidate generator.
- `src/examples.mjs`: four synthetic practice models.
- `src/workspace.mjs`: workspace and publication validation.
- `src/index.js`: real Forge backend.
- `ui/`: self-contained source, warm cream/chocolate UI, responsive navigation and inspectors.
- `static/app/`: built Forge front end.
- `build.mjs`: reproducible offline & Forge bundle build.
- `tests/`: deterministic Node test suite and optional local Chromium smoke test.
- `docs/`: installation/submission checklist, demo script, pitch and verification record.

## Run tests and rebuild

```powershell
npm ci
npm test
npm run build
```

Optional browser smoke: install Python + Playwright, then `playwright install chromium`, and run `python tests/browser_smoke.py`. To use an existing Chromium executable, set CHROMIUM_PATH. The smoke tests use the local preview only, not an Atlassian account.

Test coverage includes direct-compatible rollout, required bridge, unsatisfiable deadlock, held gate, every modeled intermediate state, reverse paths, proposed bridges, malformed input, stale publication evidence, and avoidance of unauthorized demonstration publication.

## Known limitations and next steps
- Forge is source-complete but actual authenticated CLI lint, live Jira installation and integration verification must be performed in your account. The manifest's offline validator and local preview/tests are separate from live deployment.
- UI contains 30 functional views, not 30 independent products; all share the model and evidence.
- No Confluence, Rovo, Teamwork Graph or MCP integration is implemented. Do not enter bonus categories that require them.
- Version semantics and durations require human evidence. Model-compatible is not a guarantee of deployment success.
- Original CSS illustration and bundled Manrope font. Manrope license is in assets/Manrope-LICENSE.txt; dependencies are pinned in package-lock.json and retain their own licenses.
