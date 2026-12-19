# Third-Party Notices

This file tracks third-party runtime dependencies included in React Native Voice Flow packages. Original code in this repository is licensed under the MIT License (see [LICENSE](LICENSE)).

## Runtime Dependencies (Phase 0)

| Package | Version | License | Used By              | Purpose                                           |
| ------- | ------- | ------- | -------------------- | ------------------------------------------------- |
| `zod`   | `4.6.7` | MIT     | `@voiceflow-rn/core` | Runtime schema validation at untrusted boundaries |

## Development Tooling (Not Shipped in Package Distributions)

| Package                  | Version   | License    | Purpose                                     |
| ------------------------ | --------- | ---------- | ------------------------------------------- |
| `typescript`             | `6.0.3`   | Apache-2.0 | Compiler and declaration generation         |
| `vitest`                 | `5.1.2`   | MIT        | Unit and contract test runner               |
| `@vitest/coverage-v8`    | `5.1.2`   | MIT        | V8 coverage reporting                       |
| `eslint`                 | `10.17.0` | MIT        | Static analysis / linting                   |
| `@eslint/js`             | `10.0.1`  | MIT        | ESLint core JS rules                        |
| `typescript-eslint`      | `8.76.0`  | MIT        | TypeScript ESLint parser and rules          |
| `eslint-config-prettier` | `10.2.0`  | MIT        | Disable conflicting ESLint formatting rules |
| `globals`                | `17.15.0` | ISC        | Node global definitions for scripts         |
| `prettier`               | `3.10.3`  | MIT        | Code formatting                             |
| `@types/node`            | `26.6.12` | MIT        | Node.js type definitions for scripts/tests  |

> Note: Full transitive license inventory will be audited and refreshed prior to any public beta release (Phase 4).
