#!/usr/bin/env node
// Packs skill/l-plate into web/public/skill/ (SKILL.md, lplate.mjs, l-plate.zip, SHA256SUMS).
// With LPLATE_ADDRESS set, the packed helper has the deployed address built in.
//   LPLATE_ADDRESS=0x… SITE_URL=https://… node scripts/pack-skill.mjs
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const brand = JSON.parse(readFileSync(join(root, 'brand.json'), 'utf8'));
const addr = process.env.LPLATE_ADDRESS || '';
const site = (process.env.SITE_URL || brand.site).replace(/\/$/, '');
if (addr && !/^0x[0-9a-fA-F]{40}$/.test(addr)) throw new Error('LPLATE_ADDRESS is not an address');

let helper = readFileSync(join(root, 'skill/l-plate/lplate.mjs'), 'utf8');
helper = helper.replace(/const DEFAULT_CONTRACT = '[^']*';[^\n]*/, `const DEFAULT_CONTRACT = '${addr}'; // L-Plate on BNB Chain`);
helper = helper.replace(/const BRAND = '[^']*';/, `const BRAND = '${brand.name}';`);
let skill = readFileSync(join(root, 'skill/l-plate/SKILL.md'), 'utf8');
skill = skill.replace(/homepage: \S+/, `homepage: ${site}`);
if (addr) skill = skill.replace('The contract address and public BNB Chain nodes are built in.',
  `The contract address (\`${addr}\`, BNB Chain, source verified on BscScan) and public BNB Chain nodes are built in.`);

const out = join(root, 'web/public/skill');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'SKILL.md'), skill);
writeFileSync(join(out, 'lplate.mjs'), helper);

const tmp = mkdtempSync(join(tmpdir(), 'lplate-skill-'));
mkdirSync(join(tmp, 'l-plate'));
writeFileSync(join(tmp, 'l-plate/SKILL.md'), skill);
writeFileSync(join(tmp, 'l-plate/lplate.mjs'), helper);
rmSync(join(out, 'l-plate.zip'), { force: true });
execFileSync('zip', ['-X', '-q', '-r', join(out, 'l-plate.zip'), 'l-plate'], { cwd: tmp });
rmSync(tmp, { recursive: true, force: true });

const sum = (f) => createHash('sha256').update(readFileSync(join(out, f))).digest('hex');
writeFileSync(join(out, 'SHA256SUMS'), ['SKILL.md', 'lplate.mjs', 'l-plate.zip'].map((f) => `${sum(f)}  ${f}`).join('\n') + '\n');
console.log(`packed skill into web/public/skill (contract: ${addr || 'not set'}, site: ${site})`);
