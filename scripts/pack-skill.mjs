#!/usr/bin/env node
// Packs skill/dr-agent into web/public/skill/ (SKILL.md, dragent.mjs, dr-agent.zip, SHA256SUMS) and
// skill/llms.txt into web/public/llms.txt. With the contract address set, the packed helper and llms.txt
// have it built in.
//   DRAGENT_ADDRESS=0x… [SITE_URL=https://…] node scripts/pack-skill.mjs
// (LPLATE_ADDRESS still works.) The product name lives in the helper's BRAND constant.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = 'dr-agent';
const HELPER = 'dragent.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const addr = process.env.DRAGENT_ADDRESS || process.env.LPLATE_ADDRESS || '';
const site = (process.env.SITE_URL || 'https://dragent.exprmnts.fun').replace(/\/$/, '');
if (addr && !/^0x[0-9a-fA-F]{40}$/.test(addr)) throw new Error('DRAGENT_ADDRESS is not an address');

let helper = readFileSync(join(root, `skill/${SKILL}/${HELPER}`), 'utf8');
helper = helper.replace(/const DEFAULT_CONTRACT = '[^']*';[^\n]*/, `const DEFAULT_CONTRACT = '${addr}'; // Agent Driving Licence on BNB Chain`);
helper = helper.replace(/const SITE = '[^']*';/, `const SITE = '${site}';`);
let skill = readFileSync(join(root, `skill/${SKILL}/SKILL.md`), 'utf8');
skill = skill.replace(/homepage: \S+/, `homepage: ${site}`);
if (addr) skill = skill.replace('The contract address and public BNB Chain nodes are built in.',
  `The contract address (\`${addr}\`, BNB Chain, source verified on BscScan) and public BNB Chain nodes are built in.`);
let llms = readFileSync(join(root, 'skill/llms.txt'), 'utf8').replaceAll('https://dragent.exprmnts.fun', site);
if (addr) llms = llms.replaceAll('<CONTRACT>', addr);

const out = join(root, 'web/public/skill');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'SKILL.md'), skill);
writeFileSync(join(out, HELPER), helper);
writeFileSync(join(root, 'web/public/llms.txt'), llms);

const tmp = mkdtempSync(join(tmpdir(), 'dragent-skill-'));
mkdirSync(join(tmp, SKILL));
writeFileSync(join(tmp, `${SKILL}/SKILL.md`), skill);
writeFileSync(join(tmp, `${SKILL}/${HELPER}`), helper);
rmSync(join(out, `${SKILL}.zip`), { force: true });
execFileSync('zip', ['-X', '-q', '-r', join(out, `${SKILL}.zip`), SKILL], { cwd: tmp });
rmSync(tmp, { recursive: true, force: true });

const sum = (f) => createHash('sha256').update(readFileSync(join(out, f))).digest('hex');
writeFileSync(join(out, 'SHA256SUMS'), ['SKILL.md', HELPER, `${SKILL}.zip`].map((f) => `${sum(f)}  ${f}`).join('\n') + '\n');
console.log(`packed ${SKILL} into web/public/skill and llms.txt into web/public (contract: ${addr || 'not set'}, site: ${site})`);
