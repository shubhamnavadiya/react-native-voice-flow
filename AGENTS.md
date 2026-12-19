# Repository-wide agent instructions

Read `docs/SRS.md`, `docs/ARCHITECTURE.md`, and project memory (`docs/PROJECT_CONTEXT.md`, `docs/DEVELOPMENT_STATUS.md`, `docs/DECISIONS.md`, `docs/BLOCKERS.md`) before changes. Use `prompts/PHASES.md` one phase at a time; read prior `docs/evidence/phase-*.md`. Human owner: Shubham Navadiya. If the repository already exists, inspect git status/branch/log, never overwrite unrelated files or reset/force-push. Work within this repository only. Request review for external account actions, publishing, push, credentialed provider requests, paid services, global installs, EAS builds, destructive actions and dependency changes with unclear license/support. No WSL, Docker, emulator, secret reads outside workspace, paid spend or fabricated tests/metrics. Never commit keys, audio, transcripts, client code, production personal data, or confidential materials. Use synthetic fixtures only.

- Keep core pure TypeScript and free of React, native APIs, I/O, provider SDKs. Provider adapters isolated; use dependency inversion, typed ports, runtime validation at boundaries. No unnecessary framework, global singletons, unbounded retries, unsafe casts, eval or arbitrary model tools.
- Model output is untrusted. Validate schema and strict proposal envelope, ID/revision/session, types and limits. Never emit irreversible effects from model or partial transcript. User must explicitly review + confirm current revision and submit; host independently validates. Sensitive fields manual/local by default. Stop mic on background, cancel, teardown. Default no persistence/telemetry; redact diagnostics. No permanent provider secrets in RN app.
- Use strict TypeScript, explicit exported API, clear tests, deterministic fixtures, small modules, named errors. No placeholder package represented as working. Keep compatibility list honest; mock != real voice. Use current official docs before native/provider changes and pin exact tested versions. Preferred Windows-native commands, physical devices.
- Before action: describe changes, list affected files, dependencies, constraints, risks, acceptance IDs. Implement focused slice; run relevant checks then full available gates. Never skip a failing test or change spec merely to make CI green; fix or record blocker. No false coverage/build/test claims. Limit automatic remediation to two focused attempts per blocker; then report.
- Update API docs, ADRs, CHANGELOG and evidence. Evidence includes commands, actual exit codes/test results, manual checks not run, commit SHA or dirty status, known blockers and scope. Keep code readable and commits meaningful. Do not perform any public publishing or external submission without owner review.
- At end of each phase stop. Report implementation summary, evidence path, commands/results, remaining risks, next phase prerequisite and exact next prompt. Human approves continuation. Never silently proceed to next phase.

## Workspace Rules and Skills

Focused workspace rules live in `.agents/rules/` (architecture, typescript, react-native, security-privacy, testing, git-release, documentation, dependencies). Reusable runbooks live in `.agents/skills/*/SKILL.md`. No executable agent hooks or unrestricted automation are configured.

## Windows-Native PowerShell Note

When PowerShell ExecutionPolicy blocks `npm.ps1` / `pnpm.ps1`, invoke `npm.cmd` and `pnpm.cmd` directly instead of changing machine-wide execution policies. Optimize commands and installs for 8 GB RAM hardware.
