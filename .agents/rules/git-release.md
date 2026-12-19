---
description: Git workflow, release gates, and approval requirements.
---

# Git and Release Management Rule

- Inspect `git status`, branch, and recent log before making changes; never overwrite unrelated files, reset, or force-push.
- Use conventional, meaningful commit messages (e.g., `chore:`, `feat:`, `fix:`, `docs:`, `test:`).
- Never push to remote, create GitHub releases, create tags, or publish npm packages without explicit owner approval.
- Keep GitHub Actions workflows least-privilege (`contents: read`) with no secrets exposed in pull request workflows.
- Verify `pnpm install --frozen-lockfile` and all applicable checks before completing a phase.
- Complete the checklist in `docs/RELEASE_CHECKLIST.md` before any public release candidate.
