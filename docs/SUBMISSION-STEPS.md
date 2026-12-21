# Previa: submission checklist (India time)
Deadline: 23 December 2026, 1:30 AM IST (22 December noon PST). Submit by the evening of 22 December if possible. Check https://codegeist2026.devpost.com/rules.

## 1. Prepare on your laptop
Extract Previa-Codegeist-2026.zip. Open Previa.html to learn the app; this is not the judge installation URL.
Open https://developer.atlassian.com/platform/forge/getting-started/ and sign in to Atlassian. Set up a Jira developer/test site and supported Node.js (22 LTS recommended).
Open a terminal in the extracted Previa directory, run npm ci and npm run check.
Install Forge CLI: npm install -g @forge/cli
Run forge login, following official sign-in prompts. Never send a token in chat or commit one to Git.
Run forge register (name Previa), forge lint, forge deploy, forge install. Choose Jira, your development environment and own site. Follow prompts. See README.md if a step fails.
## 2. Test before presenting
Create a test Jira project and issue. Use README.md's actual Jira workflow. Import the issue, define a provider/consumer dependency, add a gate referencing the real issue, rehearse, confirm a publication, verify its issue comment and reload to verify persistence. Check that demo mode never displays real Jira evidence.
## 3. Give judges an installable copy
Run forge deploy -e production. Sign in to https://developer.atlassian.com/console/myapps/. Select Previa, Distribution, Sharing (not within organization only), Jira, Save and copy the genuine installation URL. Test another authorized installation. Never invent a link.
## 4. Submit
Record the installed app, using docs/VIDEO-SCRIPT.md; upload a public YouTube video under five minutes. Fill the Devpost form, category Apps for Software Teams, real installation link, video URL, clear judge testing instructions, description from DEVPOST.md updated to match actual results. Optional GitHub: upload the extracted source with no credentials or confidential data. Submit before the deadline.
Two stated judging stages: eligibility/implementation pass-fail, then five equal criteria (technical implementation, design, impact, innovation, presentation). Judging 6 Jan–4 Feb IST. Winners around 15 Feb 2027 (Pacific date). No compulsory interview specified.
