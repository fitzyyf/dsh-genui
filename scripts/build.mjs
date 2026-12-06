/**
 * Build both halves of the bundle.
 *
 * The Host half is one ESM module the Harness imports; the browser half is one
 * script the page evaluates through its module loader. Both are produced from
 * the TypeScript sources, so a change to either is one command away.
 */
import { execFileSync } from 'node:child_process';

const bun = process.env.BUN ?? 'bun';

console.log('building the Host half');
execFileSync(bun, [
  'build', 'src/host/index.ts',
  '--target=node', '--format=esm',
  '--outfile=dist/index.js',
], { stdio: 'inherit', env: { ...process.env, NODE_ENV: 'production' } });

console.log('building the browser half');
execFileSync(bun, [
  'build', 'src/client.tsx',
  '--target=browser', '--format=cjs',
  '--external', 'react', '--external', 'react/jsx-runtime',
  '--outfile=dist/client.js',
], { stdio: 'inherit', env: { ...process.env, NODE_ENV: 'production' } });

console.log('wrapping the browser half for the module loader');
execFileSync(process.execPath, ['scripts/build-client.mjs'], { stdio: 'inherit' });

console.log('copying into the package root');
execFileSync('cp', ['dist/index.js', 'index.js'], { stdio: 'inherit' });
execFileSync('cp', ['dist/client.js', 'client.js'], { stdio: 'inherit' });
console.log('done');
