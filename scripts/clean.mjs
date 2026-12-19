import { rmSync } from 'node:fs';
import { resolve } from 'node:path';

const targets = process.argv.slice(2);
const defaultTargets = [
  'packages/core/dist',
  'packages/adapter-mock/dist',
  'packages/react-native/dist',
  'coverage',
];

for (const target of targets.length > 0 ? targets : defaultTargets) {
  rmSync(resolve(process.cwd(), target), { recursive: true, force: true });
}
