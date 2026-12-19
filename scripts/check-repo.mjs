import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const errors = [];

const requiredFiles = [
  'AGENTS.md',
  'START-HERE.md',
  'README.md',
  'LICENSE',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CODE_OF_CONDUCT.md',
  'MAINTAINERS.md',
  'CHANGELOG.md',
  'ROADMAP.md',
  'THIRD_PARTY_NOTICES.md',
  'package.json',
  'pnpm-workspace.yaml',
  'tsconfig.base.json',
  'tsconfig.tests.json',
  '.gitignore',
  '.gitattributes',
  '.editorconfig',
  '.env.example',
  'docs/SRS.md',
  'docs/ARCHITECTURE.md',
  'docs/RELEASE-PLAN.md',
  'docs/ENVIRONMENT.md',
  'docs/LOCAL_SETUP_WINDOWS.md',
  'docs/PROJECT_CONTEXT.md',
  'docs/DEVELOPMENT_STATUS.md',
  'docs/DECISIONS.md',
  'docs/BLOCKERS.md',
  'docs/REQUIREMENTS_TRACEABILITY.md',
  'docs/COMPATIBILITY.md',
  'docs/TEST_PLAN.md',
  'docs/THREAT_MODEL.md',
  'docs/API.md',
  'docs/RELEASE_CHECKLIST.md',
  'docs/GITHUB_SETUP.md',
  'docs/decisions/0001-provider-independent-core.md',
  'docs/decisions/0002-schema-validation-and-user-confirmation.md',
  'docs/decisions/0003-monorepo-and-toolchain-selection.md',
  'docs/decisions/0004-security-and-privacy-principles.md',
  'docs/decisions/0005-package-naming-and-distribution.md',
  '.github/workflows/ci.yml',
  '.github/workflows/release-manual.yml',
  '.github/PULL_REQUEST_TEMPLATE.md',
  '.github/ISSUE_TEMPLATE/bug_report.yml',
  '.github/ISSUE_TEMPLATE/feature_request.yml',
  '.github/ISSUE_TEMPLATE/provider_adapter_request.yml',
  '.github/ISSUE_TEMPLATE/documentation.yml',
  'packages/core/package.json',
  'packages/adapter-mock/package.json',
  'packages/react-native/package.json',
];

for (const file of requiredFiles) {
  if (!existsSync(resolve(root, file))) {
    errors.push(`Missing required repository file: ${file}`);
  }
}

const rootPkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
if (rootPkg.private !== true) {
  errors.push('Root package.json must remain "private": true.');
}
if (!rootPkg.packageManager || !String(rootPkg.packageManager).startsWith('pnpm@')) {
  errors.push('Root package.json must pin packageManager to pnpm@<version>.');
}

for (const pkgDir of ['packages/core', 'packages/adapter-mock', 'packages/react-native']) {
  const pkg = JSON.parse(readFileSync(resolve(root, pkgDir, 'package.json'), 'utf8'));
  if (!pkg.exports?.['.']) {
    errors.push(`${pkgDir}/package.json must define explicit exports["."]`);
  }
  if (pkg.license !== 'MIT') {
    errors.push(`${pkgDir}/package.json must specify MIT license.`);
  }
}

if (errors.length > 0) {
  console.error('Repository check FAILED:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Repository check passed: all ${requiredFiles.length} required files and metadata verified.`,
);
