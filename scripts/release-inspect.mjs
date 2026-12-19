import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';

const root = process.cwd();
const outDir = resolve(root, 'release-artifacts');
const manifestPath = join(outDir, 'manifest.json');

if (!existsSync(manifestPath)) {
  console.error('Missing release-artifacts/manifest.json. Run "pnpm release:pack" first.');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const errors = [];

const secretPatterns = [
  { regex: /\bsk-[A-Za-z0-9_-]{20,}\b/, label: 'OpenAI-style API key' },
  { regex: /\bAKIA[0-9A-Z]{16}\b/, label: 'AWS access key ID' },
  { regex: /\bghp_[A-Za-z0-9]{36}\b/, label: 'GitHub PAT' },
  { regex: /\bnpm_[A-Za-z0-9]{30,}\b/, label: 'npm token' },
  { regex: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, label: 'Private key block' },
];

const machinePathPatterns = [
  { regex: /[A-Za-z]:\\Users\\/i, label: 'Windows user path' },
  { regex: /[A-Za-z]:\\react-native-voice-flow/i, label: 'Local repo path' },
  { regex: /\/Users\/[^/\s]+\//, label: 'macOS user path' },
  { regex: /\/home\/[^/\s]+\//, label: 'Linux home path' },
];

const forbiddenPathPatterns = [
  /^src\//,
  /^tests\//,
  /^node_modules\//,
  /^coverage\//,
  /^examples\//,
  /^\.env/,
  /^\.git/,
  /\.pem$/i,
  /\.key$/i,
  /\.test\.(js|ts|tsx|d\.ts)$/,
];

function walkFiles(base, dir = base) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(base, full));
    } else if (entry.isFile()) {
      results.push({ full, rel: relative(base, full).replace(/\\/g, '/') });
    }
  }
  return results;
}

function collectExportTargets(exp) {
  const targets = [];
  if (typeof exp === 'string') {
    targets.push(exp);
  } else if (exp && typeof exp === 'object') {
    for (const val of Object.values(exp)) {
      targets.push(...collectExportTargets(val));
    }
  }
  return targets;
}

const tempDir = mkdtempSync(join(tmpdir(), 'vf-inspect-'));
try {
  for (const artifact of manifest.artifacts) {
    const tgzPath = join(outDir, artifact.tarball);
    if (!existsSync(tgzPath)) {
      errors.push(`Missing tarball: ${artifact.tarball}`);
      continue;
    }

    const dest = join(tempDir, artifact.tarball.replace(/\.tgz$/, ''));
    mkdirSync(dest, { recursive: true });
    execFileSync('tar', ['-xzf', tgzPath, '-C', dest], { stdio: 'inherit' });

    const pkgRoot = join(dest, 'package');
    const pkgJsonPath = join(pkgRoot, 'package.json');
    if (!existsSync(pkgJsonPath)) {
      errors.push(`${artifact.tarball}: missing package.json`);
      continue;
    }

    const pkg = JSON.parse(readFileSync(pkgJsonPath, 'utf8'));
    if (pkg.name !== artifact.name) {
      errors.push(`${artifact.tarball}: name mismatch (${pkg.name} !== ${artifact.name})`);
    }
    if (pkg.version !== artifact.version) {
      errors.push(`${artifact.tarball}: version mismatch (${pkg.version} !== ${artifact.version})`);
    }

    for (const required of [
      'LICENSE',
      'README.md',
      'package.json',
      'dist/index.js',
      'dist/index.d.ts',
    ]) {
      if (!existsSync(join(pkgRoot, required))) {
        errors.push(`${artifact.tarball}: missing required file "${required}"`);
      }
    }

    // Check zero workspace:* references remain in packed manifest
    for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
      const deps = pkg[field] ?? {};
      for (const [depName, depSpec] of Object.entries(deps)) {
        if (String(depSpec).includes('workspace:')) {
          errors.push(
            `${artifact.tarball}: unresolved workspace protocol in ${field}.${depName} = "${depSpec}"`,
          );
        }
      }
    }

    // Verify all declared export targets exist
    const targets = collectExportTargets(pkg.exports);
    for (const target of targets) {
      const normalized = target.replace(/^\.\//, '');
      if (!existsSync(join(pkgRoot, normalized))) {
        errors.push(`${artifact.tarball}: export target missing "${target}"`);
      }
    }

    // Inspect all files for forbidden paths, secrets, and local machine paths
    const files = walkFiles(pkgRoot);
    for (const f of files) {
      for (const rx of forbiddenPathPatterns) {
        if (rx.test(f.rel)) {
          errors.push(`${artifact.tarball}: forbidden file included "${f.rel}"`);
        }
      }
      if (/\.(js|mjs|cjs|d\.ts|json|md|map)$/i.test(f.rel)) {
        const text = readFileSync(f.full, 'utf8');
        for (const p of secretPatterns) {
          if (p.regex.test(text)) {
            errors.push(`${artifact.tarball}:${f.rel} matched secret pattern (${p.label})`);
          }
        }
        for (const p of machinePathPatterns) {
          if (p.regex.test(text)) {
            errors.push(`${artifact.tarball}:${f.rel} contains machine-specific path (${p.label})`);
          }
        }
      }
    }

    console.log(
      `Inspected ${artifact.name}@${artifact.version}: ${files.length} files, deps=${JSON.stringify(pkg.dependencies ?? {})}, peers=${JSON.stringify(pkg.peerDependencies ?? {})}, private=${String(Boolean(pkg.private))}`,
    );
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

if (errors.length > 0) {
  console.error('\nRelease artifact inspection FAILED:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('\nRelease artifact inspection PASSED: all tarballs clean and valid.');
