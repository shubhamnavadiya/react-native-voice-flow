import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = process.cwd();
const outDir = resolve(root, 'release-artifacts');
const pnpmBin = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const packageDirs = ['packages/core', 'packages/adapter-mock', 'packages/react-native'];

function sha256(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function dirStats(dir) {
  let bytes = 0;
  let files = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = dirStats(full);
      bytes += sub.bytes;
      files += sub.files;
    } else if (entry.isFile()) {
      bytes += statSync(full).size;
      files += 1;
    }
  }
  return { bytes, files };
}

function getCommitSha() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

function isDirty() {
  try {
    return (
      execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim()
        .length > 0
    );
  } catch {
    return true;
  }
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

console.log('Building workspace packages...');
execFileSync(pnpmBin, ['-r', '--filter', './packages/*', 'run', 'build'], {
  cwd: root,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

const tempExtract = mkdtempSync(join(tmpdir(), 'vf-pack-stats-'));
const artifacts = [];

try {
  for (const relDir of packageDirs) {
    const pkgDir = resolve(root, relDir);
    const pkg = JSON.parse(readFileSync(resolve(pkgDir, 'package.json'), 'utf8'));
    const unscoped = String(pkg.name).replace(/^@/, '').replace('/', '-');
    const tgzName = `${unscoped}-${pkg.version}.tgz`;

    console.log(`Packing ${pkg.name}@${pkg.version}...`);
    execFileSync(pnpmBin, ['pack', '--pack-destination', outDir], {
      cwd: pkgDir,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });

    const tgzPath = join(outDir, tgzName);
    if (!existsSync(tgzPath)) {
      throw new Error(`Expected packed tarball not found: ${tgzPath}`);
    }

    const extractDest = join(tempExtract, unscoped);
    mkdirSync(extractDest, { recursive: true });
    execFileSync('tar', ['-xzf', tgzPath, '-C', extractDest], { stdio: 'inherit' });
    const stats = dirStats(join(extractDest, 'package'));
    const compressedBytes = statSync(tgzPath).size;

    artifacts.push({
      name: pkg.name,
      version: pkg.version,
      directory: relDir,
      privateFlag: Boolean(pkg.private),
      tarball: tgzName,
      compressedBytes,
      unpackedBytes: stats.bytes,
      fileCount: stats.files,
      sha256: sha256(tgzPath),
    });
  }
} finally {
  rmSync(tempExtract, { recursive: true, force: true });
}

const manifest = {
  generatedAt: new Date().toISOString(),
  commitSha: getCommitSha(),
  workingTreeDirty: isDirty(),
  buildEnvironment: {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
  },
  note: 'Validation candidate only. No package has been published to npm.',
  artifacts,
};

writeFileSync(join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
writeFileSync(
  join(outDir, 'SHA256SUMS.txt'),
  `${artifacts.map((a) => `${a.sha256}  ${a.tarball}`).join('\n')}\n`,
  'utf8',
);

console.log('\nGenerated release artifacts (NOT published):');
for (const a of artifacts) {
  console.log(
    `  - ${a.tarball} | ${(a.compressedBytes / 1024).toFixed(2)} KiB gzip | ${(a.unpackedBytes / 1024).toFixed(2)} KiB unpacked | ${a.fileCount} files | sha256:${a.sha256.slice(0, 12)}...`,
  );
}
