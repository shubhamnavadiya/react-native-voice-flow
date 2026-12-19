# GitHub Repository Setup Recommendations

> Agents do **not** modify external GitHub repository settings automatically. Apply these recommendations manually in GitHub Settings as owner.

## Recommended Labels

| Label              | Color     | Purpose                                                   |
| ------------------ | --------- | --------------------------------------------------------- |
| `bug`              | `#d73a4a` | Confirmed defect                                          |
| `enhancement`      | `#a2eeef` | New feature or improvement                                |
| `adapter`          | `#5319e7` | AI provider adapter proposal or bug                       |
| `documentation`    | `#0075ca` | Documentation improvements                                |
| `security`         | `#b60205` | Security hardening or privacy issue                       |
| `accessibility`    | `#1d76db` | Screen reader, font scaling, or keyboard issue            |
| `needs-triage`     | `#fbca04` | New issue awaiting maintainer review                      |
| `needs-repro`      | `#d93f0b` | Missing reproducible steps or environment info            |
| `good first issue` | `#7057ff` | Scoped task suitable for new contributors                 |
| `blocked`          | `#e4e669` | Waiting on upstream dependency, device, or owner decision |

## Recommended Branch Protection (`main`)

- Require a pull request before merging
- Require status checks to pass (`Verify (ubuntu-latest)`, `Verify (windows-latest)`, `Dependency security audit`)
- Require conversation resolution before merging
- Block force pushes and branch deletions
- Require linear history or clean squash merges

## Recommended Security Settings

- Enable **Private Vulnerability Reporting** (referenced by `SECURITY.md`)
- Enable **Dependabot alerts** and security updates (review PRs carefully before merging)
- Enable **Secret scanning** and **Push protection** (if available on repository plan)
- Keep default `GITHUB_TOKEN` workflow permissions set to **Read repository contents**
