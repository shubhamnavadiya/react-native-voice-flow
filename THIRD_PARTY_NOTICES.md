# Third-Party Notices

This file tracks third-party dependencies in React Native Voice Flow. Original code in this repository is licensed under the MIT License (see [LICENSE](LICENSE)).

Verified via `pnpm.cmd run release:licenses` on **2026-12-20**.

## Shipped SDK Runtime Dependencies (Included in Candidate Tarballs / Consumer Resolution)

| Package | Version | License | Used By                            | Purpose                                           |
| ------- | ------- | ------- | ---------------------------------- | ------------------------------------------------- |
| `zod`   | `4.6.7` | MIT     | `@shubhamnavadiya/voice-flow-core` | Runtime schema validation at untrusted boundaries |

- `@shubhamnavadiya/voice-flow-adapter-mock`: **zero** external runtime dependencies (depends only on `@shubhamnavadiya/voice-flow-core`).
- `@shubhamnavadiya/react-native-voice-flow`: **zero** external runtime dependencies (depends on `@shubhamnavadiya/voice-flow-core`; peer dependencies `react@^19.3.0`, `react-native@>=0.88.0 <0.89.0`).

## Expo Demo Transitive Production Dependencies (NOT Shipped in SDK Tarballs)

Summary of `examples/expo-demo` transitive production dependency licenses (verified `2026-12-20`):

- `MIT`: 349, `ISC`: 20, `Apache-2.0`: 4, `BSD-3-Clause`: 3, `BlueOak-1.0.0`: 3, `BSD-2-Clause`: 2, `MPL-2.0`: 2 (`lightningcss`, `lightningcss-win32-x64-msvc`), `Unlicense`: 2, `(BSD-3-Clause OR GPL-2.0)`: 1 (`node-forge`), `(MIT OR Apache-2.0)`: 1, `(MIT OR CC0-1.0)`: 1, `0BSD`: 1, `CC-BY-4.0`: 1, `Python-2.0`: 1.

These packages are part of the Expo SDK 58 example application toolchain only and are **not** bundled into or required by the 3 publishable SDK tarballs.

## Development Tooling (Not Shipped in Package Distributions)

| Package                         | Version   | License    | Purpose                                     |
| ------------------------------- | --------- | ---------- | ------------------------------------------- |
| `typescript`                    | `6.0.3`   | Apache-2.0 | Compiler and declaration generation         |
| `vitest`                        | `5.1.2`   | MIT        | Unit and contract test runner               |
| `@vitest/coverage-v8`           | `5.1.2`   | MIT        | V8 coverage reporting                       |
| `jest`                          | `30.5.2`  | MIT        | React Native SDK test runner                |
| `jest-expo`                     | `58.0.17` | MIT        | Expo SDK 58 Jest preset                     |
| `@jest/globals`                 | `30.5.2`  | MIT        | Explicit typed Jest globals                 |
| `@testing-library/react-native` | `14.1.1`  | MIT        | React Native component & hook testing       |
| `eslint`                        | `10.17.0` | MIT        | Static analysis / linting                   |
| `@eslint/js`                    | `10.0.1`  | MIT        | ESLint core JS rules                        |
| `typescript-eslint`             | `8.76.0`  | MIT        | TypeScript ESLint parser and rules          |
| `eslint-config-prettier`        | `10.2.0`  | MIT        | Disable conflicting ESLint formatting rules |
| `globals`                       | `17.15.0` | ISC        | Node global definitions for scripts         |
| `prettier`                      | `3.10.3`  | MIT        | Code formatting                             |
| `@types/node`                   | `26.6.12` | MIT        | Node.js type definitions                    |
| `@types/react`                  | `19.3.4`  | MIT        | React 19 type definitions                   |

> Disclaimer: This inventory is provided for open-source attribution transparency and is not a legal certification.
