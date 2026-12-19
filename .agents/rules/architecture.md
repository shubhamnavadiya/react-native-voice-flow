---
description: Core architecture, package boundaries, and dependency inversion rules.
---

# Architecture Rule

- `packages/core` MUST remain pure TypeScript with zero React, React Native, Expo, native module, Node.js I/O, or AI provider SDK dependencies.
- Use dependency inversion: core defines `VoiceProvider` and `ProviderSession` ports; adapters implement them in isolated packages.
- Keep business logic deterministic and side-effect free; host owns auth, storage, and final submission.
- Model output is untrusted proposal data only. Never allow a provider or partial transcript to submit a form or execute arbitrary tools.
- Do not introduce global singletons or unnecessary state-management frameworks.
- Never publish or present placeholder packages as working implementations.
- Verify boundaries with `pnpm run check:boundaries`.
