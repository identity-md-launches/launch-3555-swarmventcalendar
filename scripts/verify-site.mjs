#!/usr/bin/env node
// Checks that web/ holds exactly the files listed in docs/site-files.sha256 with those hashes,
// that dist/ is byte-identical to web/, and that the site's contract address is the deployed one.
// Usage, from the repository root: node scripts/verify-site.mjs
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const walk = dir => readdirSync(dir).flatMap(name => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const hashes = dir => new Map(walk(join(root, dir)).map(path =>
  [relative(join(root, dir), path).split('\\').join('/'), createHash('sha256').update(readFileSync(path)).digest('hex')]));

let problems = 0;
const fail = message => { console.error('FAIL ' + message); problems++; };

const expected = new Map(readFileSync(join(root, 'docs/site-files.sha256'), 'utf8').trim().split('\n')
  .map(line => { const [hash, file] = line.split(/\s+\*?/); return [file.replace(/^\.\//, ''), hash]; }));
const web = hashes('web');
for (const [file, hash] of expected) {
  if (!web.has(file)) fail(`web/${file} is missing`);
  else if (web.get(file) !== hash) fail(`web/${file} differs from the manifest`);
}
for (const file of web.keys()) if (!expected.has(file)) fail(`web/${file} is not in the manifest`);

if (!existsSync(join(root, 'dist'))) fail('dist/ is missing: run sh scripts/export-site.sh');
else {
  const dist = hashes('dist');
  for (const [file, hash] of web) if (dist.get(file) !== hash) fail(`dist/${file} does not match web/${file}`);
  for (const file of dist.keys()) if (!web.has(file)) fail(`dist/${file} is not in web/`);
}

const site = JSON.parse(readFileSync(join(root, 'web/deployment.json'), 'utf8'));
const DEPLOYED = '0xa6c835f3791bea91820267155e1291b752128376';
if (site.chainId !== 1 || site.contractAddress.toLowerCase() !== DEPLOYED) fail('web/deployment.json does not name the deployed SwarmventCalendar');

if (problems) { console.error(`${problems} problem(s)`); process.exit(1); }
console.log(`OK: ${web.size} files in web/ match docs/site-files.sha256; dist/ is identical; contract ${site.contractAddress} on chain ${site.chainId}`);
