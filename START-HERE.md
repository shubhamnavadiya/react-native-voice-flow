# React Native Voice Flow — Start here
This is a planning and agent prompt kit, not SDK source code or an already published project. English specs/prompts intended for Antigravity, Cursor or Codex. Target Windows native, physical Android, no WSL/Docker or unauthorized spend. The directory F:\react-native-voice-flow is suggested only; use your own preferred directory.

1. Extract the ZIP into a NEW empty folder named react-native-voice-flow (contents at root). If you already have a repo, copy the three planning files deliberately after reviewing conflicts; do not overwrite working files.
2. Open the folder in Antigravity IDE. Use Request Review permissions. AGENTS.md is the persistent rule file. See https://antigravity.google/docs/rules/ .
3. In a terminal (PowerShell), check node --version, pnpm --version, git --version. Confirm git status before initializing; if new, git init -b main. Do not install global tooling automatically.
4. Open prompts/PHASES.md and paste Phase 0 into Antigravity chat. Review the proposed implementation and accept only safe repo-local actions. Let phase finish, inspect docs/evidence/phase-00.md.
5. Continue phases sequentially (fresh task/chat per phase), never start the next if a blocker affects it. The estimated first public beta is 5–7 days, real voice 8–12+ depending on compatibility and credentials. Publish under your own npm scope only when verified and approved.
6. Do not fake maintenance/adoption. Apply to https://openai.com/form/codex-for-oss/ after actual useful project is public and you have genuine maintainer evidence. No guaranteed selection. Apply with correct ChatGPT email and actual repo link.
7. Do not cancel your Plus subscription solely on expectation of selection. Review redemption terms if accepted.

Files: docs/SRS.md requirements and acceptance; docs/ARCHITECTURE.md technical system/API/security/test design; AGENTS.md agent rules; prompts/PHASES.md copy-paste execution prompts; docs/RELEASE-PLAN.md schedule and evidence checklist.

Quick first instruction if using file mentions:
"Read @AGENTS.md @docs/SRS.md @docs/ARCHITECTURE.md @prompts/PHASES.md. Execute Phase 0 only. Follow review gates and Windows-native constraints. Do not publish, spend, or modify global environment. Stop with verified command output and docs/evidence/phase-00.md."
