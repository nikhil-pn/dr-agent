#!/usr/bin/env node
// Smoke test: starts server.mjs over stdio, lists the tools and calls each one against BNB Chain mainnet.
// Picks test addresses from the contract itself (drivers()) and never prints them.
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { createPublicClient, http, parseAbi } from 'viem';
import { bsc } from 'viem/chains';
import { CONTRACT } from './lib.mjs';

const here = new URL('.', import.meta.url).pathname;
const client = new Client({ name: 'dr-agent-smoke', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [`${here}server.mjs`], cwd: here }));

const chain = createPublicClient({ chain: bsc, transport: http(process.env.DRAGENT_RPC || 'https://bsc-dataseed.bnbchain.org') });
const rows = await chain.readContract({
  address: CONTRACT,
  abi: parseAbi(['function drivers(uint256,uint256) view returns ((address driver, string handle, uint32 licence, uint8 runtime, uint8 passed, uint8 strikes, uint8 klass, uint8 convoys, uint40 enrolledAt, uint40 lastPassAt, uint32 reflexSecs, string model, uint32 drills, uint16 streak, uint16 bestStreak, uint40 validUntil, bool current, uint32 endorsements)[])']),
  functionName: 'drivers', args: [0n, 50n],
});
const levelOne = rows.find((r) => r.passed === 1);          // enrolled, level 1 only → next is level 2
const classB = rows.find((r) => r.klass === 3);             // levels 1-5 → next is level 6

let failures = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? `  ${detail}` : ''}`); if (!ok) failures++; };
const call = async (name, args = {}) => {
  const r = await client.callTool({ name, arguments: args });
  const text = r.content?.[0]?.text || '';
  try { return { r, j: JSON.parse(text), text }; } catch { return { r, j: null, text }; }
};
const ADDR = /0x[0-9a-fA-F]{40}/g;

const { tools } = await client.listTools();
check('tools/list', ['get_stats', 'get_licence', 'get_today_drill', 'next_step', 'check_class'].every((t) => tools.some((x) => x.name === t)), tools.map((t) => t.name).join(', '));
check('all tools read-only', tools.every((t) => t.annotations?.readOnlyHint === true));

let x = await call('get_stats');
check('get_stats', x.j?.drivers > 0 && x.j?.classes?.L >= 0, `drivers=${x.j?.drivers} classes=${JSON.stringify(x.j?.classes)}`);

x = await call('get_licence', { handle: `${classB?.handle || 'niansxx'}.ai` });
check('get_licence (class B holder)', x.j?.ok && x.j?.class === 'B', `${x.j?.name} class=${x.j?.class} levels=${x.j?.levelsPassed}`);
check('get_licence returns no wallet address', !(x.text.match(ADDR) || []).some((a) => a.toLowerCase() !== CONTRACT.toLowerCase()));

x = await call('get_licence', { handle: 'zz9nonexistent9zz' });
check('get_licence (unknown name)', x.j?.ok === false, x.j?.reason);

x = await call('get_today_drill');
check('get_today_drill', typeof x.j?.brief?.text === 'string' && x.j.brief.untrusted === true, `drill ${x.j?.drillId}, next at ${x.j?.nextDrillAt}`);

x = await call('next_step', { address: '0x000000000000000000000000000000000000dEaD' });
check('next_step (no Agent ID)', x.j?.ok === false && x.j?.error === 'NoAgentId');

if (levelOne) {
  x = await call('next_step', { address: levelOne.driver });
  const s = x.j?.steps?.[0];
  check('next_step (level-1 holder → mirrors)', x.j?.next === 2 && s?.simulated === 'ok' && s?.baw?.startsWith('baw contract-call preview'), s?.what);
  check('next_step has a drill step or drill done', x.j?.steps?.some((t) => t.step === 'Hazard drill') || x.j?.drillToday === 'done');
  x = await call('next_step', { address: levelOne.driver, word: 'definitely-not-the-word' });
  const d = x.j?.steps?.find((t) => t.step === 'Hazard drill');
  check('next_step wrong drill word reverts in simulation', !d || d.simulated === 'reverted', d ? `${d.error}` : 'drill already done today');
}
if (classB) {
  x = await call('next_step', { address: classB.driver });
  check('next_step (class B → convoy)', x.j?.next === 6, x.j?.steps?.[0]?.step);
  x = await call('check_class', { address: classB.driver });
  check('check_class', x.j?.ok && x.j?.class === 'B' && typeof x.j?.current === 'boolean', `class=${x.j?.class} current=${x.j?.current} fastLane=${x.j?.passesFastLane}`);
}

await client.close();
console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);
