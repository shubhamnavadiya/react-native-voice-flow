# Release, launch and application plan
Estimate only. Quality gates trump dates. Prioritize first useful beta, then genuine audio and maintenance.

| Day | Phase | Deliverable | Human approval |
|---|---|---|---|
| 1 | 0 | Workspace and toolchain ADR | Toolchain, name/license |
| 2–3 | 1 | Core schema, reducer & validation | Critical invariants |
| 3–4 | 2 | Mock provider and session contract | Contract & no-network demo |
| 4–6 | 3 | RN SDK, Expo demo | Physical Android smoke |
| 6–7 | 4 | Beta candidate, npm packaging/docs | Public repo/publish only after review |
| 7–9 | 5 | Live feasibility + secure broker | Provider choice, spend opt-in |
| 9–12+ | 6 | Real live voice + release candidate | Device evidence & release approval |
| 12–15+ | 7 | Feedback, RHF or next provider | One verified feature at a time |
| After public release | 8 | OSS application and ongoing support | Owner submits actual application |
| After feedback | 9 | Stable 1.0 | Multi-platform quality gate |

## Manual pre-publish checklist
- [ ] Names/scope and public repo verified; no brand confusion; owner approves.
- [ ] No confidential code, API keys, personal data, actual client voice recordings, private employer assets.
- [ ] Git diff reviewed, legitimate commit history; LICENSE and third-party notices reviewed.
- [ ] Frozen install, build, lint, typecheck, tests, contract, package install smoke documented.
- [ ] README names beta/mock-only limitation accurately; actual demo recording, if available.
- [ ] CI configured and actual check status reviewed; no false badge.
- [ ] Verify release contents; version + changelog; npm account 2FA or trusted publishing as applicable.
- [ ] Public repo and npm publication approved by owner; publish packages dependency-first; verify public registry and GitHub tag/release.
- [ ] Actual physical Android voice validation before calling live adapter working; iOS compatibility separately tested.
- [ ] Document issue/security contact and maintain cadence.

## Genuine launch
Day 1 after release: post short actual demo on LinkedIn, invite developers to try installation and file reproducible issues. Share with React Native/Expo communities only where allowed. Send personalized invite to developers working with long forms, accessibility or voice; don't demand stars. Week 1: respond to issues, fix actionable bugs, document compatibility, publish patch notes. Week 2+: track real package stats and feedback without invented numbers; review bug fixes, provider changes and dependency security weekly. Record actual data with dates (GitHub issues/releases, npm package page, usage feedback with permission). No mass spam, bought stars, artificial engagement or fabricated repo history.

## Codex for OSS application
Current official program: active open-source maintainers; project usefulness/adoption, role, maintenance evidence considered, rolling review; no public fixed star minimum and no guaranteed benefit. Terms require accurate information. Official references:
- https://openai.com/form/codex-for-oss/
- https://developers.openai.com/community/codex-for-oss
- https://developers.openai.com/codex/codex-for-oss-terms
Form: Shubham Navadiya; ChatGPT account email (owner enters); public GitHub profile https://github.com/shubhamnavadiya ; actual public project URL only after creation; Primary Maintainer only if true. Current form fields may change; check at time of submission. Prepare evidence links in README and private application notes: actual tag/release, docs/demo, CI, meaningful issues/PRs, compatibility, current roadmap and maintainer activity. If small but important explain real workflow benefit when allowed; no invented adoption.
Draft (use only after facts true): I maintain an open-source React Native and Expo SDK that turns structured forms into reviewable conversational workflows. The core enables validated field proposals with explicit user approval, provider adapters and a reusable developer integration. I use the SDK's real test and release evidence to maintain compatibility and address issues. Codex would support review, regression tests, issue triage, dependency updates, security fixes and release workflows.
No guaranteed approval; do not cancel subscription or buy services for eligibility alone.

## Spend and risk
Default cost target ₹0 incremental for mock beta, using current tools and public repo/npm if account eligible. Actual API charges, hosted infrastructure, EAS/macOS/iOS work, distribution fees and platform limitations are separate and require approval. Free-tier limits and acceptance are not assumed. Never make a paid request without user approval. Model-assisted coding quality is not proven until tests pass.
