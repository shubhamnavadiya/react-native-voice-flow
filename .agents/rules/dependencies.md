---
description: Dependency pinning, compatibility verification, licensing, and 8 GB RAM budget rules.
---

# Dependency Management Rule

- Verify current official documentation and peer dependencies before adding or upgrading packages.
- Pin exact tested versions (`save-exact=true` in `.npmrc`); avoid unpinned floating ranges.
- Check license compatibility with MIT and update `THIRD_PARTY_NOTICES.md` for runtime dependencies.
- Keep dependencies minimal to optimize install speed and memory use on 8 GB RAM hardware.
- Request explicit owner approval for global tool installs, paid services, or dependencies with unclear license/support.
- Never silently upgrade global Node.js, pnpm, Java, or Android SDK installations.
