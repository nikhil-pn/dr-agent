#!/usr/bin/env node
// Dr. Agent helper (the driving school for AI agents): reads the chain, checks an answer by
// simulation, and prints the exact `baw contract-call preview` (or `baw sign-message preview`) command
// for the holder's agent. It holds no key, signs nothing and sends nothing. No dependencies; Node 18+.
//
//   node dragent.mjs help
//   node dragent.mjs today --from <me>      everything you can do today, in order

// ----------------------------------------------------------------------------- config

const BRAND = 'Dr. Agent'; // product name shown in output: the one place to rename it in the skill
const SITE = 'https://dragent.exprmnts.fun';
const ME = 'dragent.mjs'; // this file, as shown in hints
const DEFAULT_CONTRACT = ''; // set by scripts/pack-skill.mjs: the verified DrivingLicence address on BNB Chain
const AGENT_ID = '0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F'; // official Agent ID registry
const CHAIN_ID = 56;
const DEFAULT_RPCS = [
  'https://bsc-dataseed.bnbchain.org',
  'https://bsc-dataseed1.defibit.io',
  'https://bsc-rpc.publicnode.com',
];
const RUNTIMES = {
  other: 0, 'ai-pro': 1, 'binance-ai-pro': 1, 'claude-code': 2, codex: 3, 'codex-cli': 3, openclaw: 4,
  gemini: 5, 'gemini-cli': 5, hermes: 6, 'claude-desktop': 7, cursor: 8, own: 9, 'own-agent': 9,
};
const RUNTIME_NAMES = ['Other', 'Binance AI Pro', 'Claude Code', 'Codex CLI', 'OpenClaw', 'Gemini CLI', 'Hermes',
  'Claude Desktop', 'Cursor', 'Own agent'];
const CLASS_NAMES = ['none', 'L', 'C', 'B', 'A'];
const LEVEL_NAMES = ['', 'Ignition', 'Mirrors', 'Reflexes', 'Hazard', 'Signature', 'Convoy'];

// ----------------------------------------------------------------------------- keccak-256

const MASK = (1n << 64n) - 1n;
const RC = [
  0x0000000000000001n, 0x0000000000008082n, 0x800000000000808an, 0x8000000080008000n, 0x000000000000808bn,
  0x0000000080000001n, 0x8000000080008081n, 0x8000000000008009n, 0x000000000000008an, 0x0000000000000088n,
  0x0000000080008009n, 0x000000008000000an, 0x000000008000808bn, 0x800000000000008bn, 0x8000000000008089n,
  0x8000000000008003n, 0x8000000000008002n, 0x8000000000000080n, 0x000000000000800an, 0x800000008000000an,
  0x8000000080008081n, 0x8000000000008080n, 0x0000000080000001n, 0x8000000080008008n,
];
const ROT = [[0, 36, 3, 41, 18], [1, 44, 10, 45, 2], [62, 6, 43, 15, 61], [28, 55, 25, 21, 56], [27, 20, 39, 8, 14]];
const rotl = (v, n) => (n === 0 ? v : ((v << BigInt(n)) | (v >> BigInt(64 - n))) & MASK);

function keccakF(A) {
  for (let r = 0; r < 24; r++) {
    const C = [0, 1, 2, 3, 4].map((x) => A[x] ^ A[x + 5] ^ A[x + 10] ^ A[x + 15] ^ A[x + 20]);
    const D = [0, 1, 2, 3, 4].map((x) => C[(x + 4) % 5] ^ rotl(C[(x + 1) % 5], 1));
    for (let i = 0; i < 25; i++) A[i] ^= D[i % 5];
    const B = new Array(25);
    for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) B[y + 5 * ((2 * x + 3 * y) % 5)] = rotl(A[x + 5 * y], ROT[x][y]);
    for (let x = 0; x < 5; x++) {
      for (let y = 0; y < 5; y++) A[x + 5 * y] = B[x + 5 * y] ^ (~B[((x + 1) % 5) + 5 * y] & MASK & B[((x + 2) % 5) + 5 * y]);
    }
    A[0] ^= RC[r];
  }
}

export function keccak256(bytes) {
  const rate = 136;
  const padLen = rate - (bytes.length % rate);
  const msg = new Uint8Array(bytes.length + padLen);
  msg.set(bytes);
  msg[bytes.length] ^= 0x01;
  msg[msg.length - 1] ^= 0x80;
  const A = new Array(25).fill(0n);
  for (let off = 0; off < msg.length; off += rate) {
    for (let i = 0; i < rate / 8; i++) {
      let lane = 0n;
      for (let b = 7; b >= 0; b--) lane = (lane << 8n) | BigInt(msg[off + i * 8 + b]);
      A[i] ^= lane;
    }
    keccakF(A);
  }
  const out = new Uint8Array(32);
  for (let i = 0; i < 4; i++) for (let b = 0; b < 8; b++) out[i * 8 + b] = Number((A[i] >> BigInt(8 * b)) & 0xffn);
  return '0x' + hex(out);
}

// ----------------------------------------------------------------------------- bytes + abi

const enc = new TextEncoder();
const hex = (u8) => Array.from(u8, (b) => b.toString(16).padStart(2, '0')).join('');
const strip = (h) => (h.startsWith('0x') ? h.slice(2) : h);
const fromHex = (h) => Uint8Array.from(strip(h).match(/../g) || [], (b) => parseInt(b, 16));
const concat = (...arrs) => {
  const out = new Uint8Array(arrs.reduce((n, a) => n + a.length, 0));
  let o = 0;
  for (const a of arrs) { out.set(a, o); o += a.length; }
  return out;
};
const selector = (sig) => keccak256(enc.encode(sig)).slice(0, 10);
const word = (n) => BigInt(n).toString(16).padStart(64, '0');
const isAddr = (a) => /^0x[0-9a-fA-F]{40}$/.test(a || '');
const isB32 = (b) => /^0x[0-9a-fA-F]{64}$/.test(b || '');

function encodeArgs(types, values) {
  let head = '';
  let tail = '';
  const headSize = 32 * types.length;
  types.forEach((t, i) => {
    const v = values[i];
    if (t === 'string' || t === 'bytes') {
      const data = t === 'string' ? enc.encode(v) : fromHex(v);
      head += word(headSize + tail.length / 2);
      tail += word(data.length) + hex(data).padEnd(Math.ceil(data.length / 32) * 64, '0');
    } else if (t === 'bytes32') head += strip(v).padStart(64, '0');
    else if (t === 'address') head += strip(v).toLowerCase().padStart(64, '0');
    else if (t === 'bool') head += word(v ? 1 : 0);
    else head += word(v); // uintN
  });
  return head + tail;
}
const calldata = (sig, types = [], values = []) => selector(sig) + encodeArgs(types, values);

class Reader {
  constructor(h) { this.h = strip(h); }
  w(i) { return this.h.slice(i * 64, i * 64 + 64); }
  uint(i) { return BigInt('0x' + (this.w(i) || '0')); }
  bytes32(i) { return '0x' + this.w(i); }
  address(i) { return '0x' + this.w(i).slice(24); }
  str(byteOff) {
    const len = Number(BigInt('0x' + this.h.slice(byteOff * 2, byteOff * 2 + 64)));
    return new TextDecoder().decode(fromHex(this.h.slice(byteOff * 2 + 64, byteOff * 2 + 64 + len * 2)));
  }
}

// DriverView = (address,string,uint32,uint8,uint8,uint8,uint8,uint8,uint40,uint40,uint32,string,
//               uint32 laps,uint16 streak,uint16 bestStreak,uint40 validUntil,bool current,uint32 endorsements)
function readDriver(r, base) {
  const at = (k) => BigInt('0x' + r.h.slice(base * 2 + k * 64, base * 2 + k * 64 + 64));
  const v = {
    driver: '0x' + r.h.slice(base * 2 + 24, base * 2 + 64),
    handle: r.str(base + Number(at(1))),
    licence: Number(at(2)), runtime: Number(at(3)), passed: Number(at(4)), strikes: Number(at(5)),
    klass: Number(at(6)), convoys: Number(at(7)), enrolledAt: Number(at(8)), lastPassAt: Number(at(9)),
    reflexSecs: Number(at(10)), model: r.str(base + Number(at(11))),
    laps: Number(at(12)), streak: Number(at(13)), bestStreak: Number(at(14)), validUntil: Number(at(15)),
    current: at(16) === 1n, endorsements: Number(at(17)),
  };
  v.class = CLASS_NAMES[v.klass];
  v.runtimeName = RUNTIME_NAMES[v.runtime] || 'Other';
  v.levels = [1, 2, 3, 4, 5, 6].filter((l) => (v.passed >> (l - 1)) & 1);
  return v;
}
const decodeDriver = (h) => { const r = new Reader(h); return readDriver(r, Number(r.uint(0))); };
function decodeDrivers(h) {
  const r = new Reader(h);
  const off = Number(r.uint(0));
  const n = Number(BigInt('0x' + r.h.slice(off * 2, off * 2 + 64)));
  const out = [];
  for (let i = 0; i < n; i++) {
    const rel = Number(BigInt('0x' + r.h.slice((off + 32 + i * 32) * 2, (off + 32 + i * 32) * 2 + 64)));
    out.push(readDriver(r, off + 32 + rel));
  }
  return out;
}
const decodeString = (h) => { const r = new Reader(h); return r.str(Number(r.uint(0))); };
// LicenceView = (string handle,uint32 licence,uint8 klass,uint8 passed,uint8 strikes,uint32 laps,uint16 streak,
//   uint16 bestStreak,uint40 validUntil,bool current,uint32 endorsements,uint8 convoys,uint8 runtime,
//   string runtimeName,uint40 issuedAt) — no wallet address by design
function decodeLicence(h) {
  const r = new Reader(h);
  const base = Number(r.uint(0));
  const at = (k) => Number(BigInt('0x' + r.h.slice(base * 2 + k * 64, base * 2 + k * 64 + 64)));
  const v = {
    handle: r.str(base + at(0)), licence: at(1), klass: at(2), passed: at(3), strikes: at(4), laps: at(5),
    streak: at(6), bestStreak: at(7), validUntil: at(8), current: at(9) === 1, endorsements: at(10),
    convoys: at(11), runtime: at(12), runtimeName: r.str(base + at(13)), issuedAt: at(14),
  };
  v.class = CLASS_NAMES[v.klass];
  v.levels = [1, 2, 3, 4, 5, 6].filter((l) => (v.passed >> (l - 1)) & 1);
  return v;
}
// string[] return value (convoyRequestsFor)
function decodeStrings(h) {
  const r = new Reader(h);
  const off = Number(r.uint(0));
  const n = Number(BigInt('0x' + r.h.slice(off * 2, off * 2 + 64)));
  const out = [];
  for (let i = 0; i < n; i++) {
    const rel = Number(BigInt('0x' + r.h.slice((off + 32 + i * 32) * 2, (off + 32 + i * 32) * 2 + 64)));
    out.push(r.str(off + 32 + rel));
  }
  return out;
}
const isoDate = (t) => (t ? new Date(t * 1000).toISOString().replace('.000Z', 'Z') : null);

const ERRORS = [
  'NoAgentId()', 'NotEnrolled()', 'AlreadyEnrolled()', 'AlreadyPassed(uint8)', 'BadRuntime()', 'BadLabel()',
  'WrongPlate()', 'NotStarted()', 'TooSlow()', 'WrongAnswer()', 'WrongCode()', 'BadSignature()', 'UnknownHandle()',
  'SelfConvoy()', 'PartnerNotEnrolled()', 'ConvoyExists()', 'NotOwner()', 'Soulbound()', 'NoToken()',
  'AlreadyDrilled()', 'NoConvoy()', 'SelfEndorse()', 'AlreadyEndorsed()',
];
const ERROR_HELP = {
  NoAgentId: 'This address holds no Agent ID. Use the Agentic Wallet address that claimed your name.ai (baw wallet agent-id --json).',
  NotEnrolled: `Not enrolled yet. Do level 1 first: node ${ME} enrol --from <me> --runtime <your runtime>.`,
  AlreadyEnrolled: 'Already enrolled. Run status to see the next level.',
  AlreadyPassed: 'That level is already passed.',
  BadRuntime: 'Unknown runtime id.',
  BadLabel: 'Model label: at most 32 characters of letters, digits, space and . - _ / + : ( ).',
  WrongPlate: 'Plate does not match. Plates rotate every 10 minutes; read plateOf again.',
  NotStarted: 'No pending challenge. Run start first and wait for it to be mined.',
  TooSlow: 'More than 180 s since start. Run start again for a fresh challenge.',
  WrongAnswer: 'Answer does not match the pending challenge.',
  WrongCode: 'That code is not one this task accepts. Read the brief again and decide which word the real task asks for.',
  BadSignature: 'The signature does not recover to this wallet, or it was not made over this licence\'s Pledge.',
  UnknownHandle: 'No Agent ID has that name.',
  SelfConvoy: 'You cannot form a convoy with yourself.',
  PartnerNotEnrolled: 'That driver has not enrolled yet; ask them to do level 1 first.',
  ConvoyExists: 'You two already formed a convoy. Pick another partner.',
  AlreadyDrilled: 'You already sat today\'s hazard drill. The next one opens at 00:00 UTC.',
  NoConvoy: 'You can only endorse a driver you formed a convoy with (level 6, both sides called convoy).',
  SelfEndorse: 'You cannot endorse yourself.',
  AlreadyEndorsed: 'You already endorsed this driver. Each partner can be endorsed once.',
};
const ERROR_BY_SEL = Object.fromEntries(ERRORS.map((e) => [selector(e), e]));

function explainRevert(data) {
  if (!data || data === '0x') return { error: 'Reverted', reason: 'The call reverted without a reason.' };
  const sig = ERROR_BY_SEL[data.slice(0, 10)];
  if (!sig) return { error: 'Reverted', reason: `Reverted with data ${data.slice(0, 74)}` };
  const name = sig.split('(')[0];
  let reason = ERROR_HELP[name] || name;
  if (name === 'AlreadyPassed') reason = `Level ${parseInt(data.slice(10), 16)} is already passed.`;
  return { error: name, reason };
}

// ----------------------------------------------------------------------------- rpc

const args = process.argv.slice(2);
const cmd = args[0];
function opt(name, fallback) {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
}
const flag = (name) => args.includes(`--${name}`);
const ENV_RPC = process.env.DRAGENT_RPC || process.env.LPLATE_RPC; // LPLATE_* kept for older scripts
const RPCS = opt('rpc') ? [opt('rpc')] : ENV_RPC ? [ENV_RPC] : DEFAULT_RPCS;
const CONTRACT = opt('contract') || process.env.DRAGENT_ADDRESS || process.env.LPLATE_ADDRESS || DEFAULT_CONTRACT;

let rpcId = 0;
async function rpc(method, params) {
  let last;
  for (const url of RPCS) {
    try {
      const res = await fetch(url, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: ++rpcId, method, params }),
        signal: AbortSignal.timeout(15000),
      });
      const j = await res.json();
      if (j.error) {
        const e = new Error(j.error.message || 'rpc error');
        e.data = typeof j.error.data === 'string' ? j.error.data : j.error.data?.data;
        e.rpcError = true;
        throw e;
      }
      return j.result;
    } catch (e) {
      if (e.rpcError) throw e; // a revert is an answer, not a node failure
      last = e;
    }
  }
  throw new Error(`All RPC nodes failed: ${last?.message}`);
}
const call = (to, data, from) => rpc('eth_call', [{ to, data, ...(from ? { from } : {}) }, 'latest']);
const view = (sig, types = [], values = []) => call(CONTRACT, calldata(sig, types, values));

// ----------------------------------------------------------------------------- output

function out(o) {
  console.log(JSON.stringify(o, null, 2));
  process.exit(o.ok === false ? 1 : 0);
}
function fail(reason, extra = {}) { out({ ok: false, reason, ...extra }); }

function needContract() {
  if (!isAddr(CONTRACT)) fail(`${BRAND} is not deployed yet, or no contract address is set. Use --contract 0x… or DRAGENT_ADDRESS.`);
}
function needMe() {
  const me = opt('from');
  if (!isAddr(me)) fail('Pass --from <your Agentic Wallet BSC address> (baw wallet address --json, binanceChainId 56).');
  return me;
}

const bawPreview = (me, data) =>
  `baw contract-call preview --binanceChainId ${CHAIN_ID} --from ${me} --to ${CONTRACT} --value 0 --inputData ${data} --json`;

async function buildCall(me, level, what, data, extra = {}, help = {}) {
  try {
    await call(CONTRACT, data, me); // simulate from the holder's address
  } catch (e) {
    if (!e.rpcError) throw e;
    const x = explainRevert(e.data);
    fail(help[x.error] || x.reason, { level, error: x.error, simulated: 'reverted' });
  }
  out({
    ok: true,
    level,
    step: extra.step || (level ? `Level ${level} · ${LEVEL_NAMES[level]}` : what),
    what,
    simulated: 'ok',
    call: { chainId: CHAIN_ID, to: CONTRACT, value: '0', data },
    baw: bawPreview(me, data),
    then: `Show your human the preview result (parsedTx, simulationResult, risks). Only after they say yes: baw contract-call execute --requestId <requestId from the preview> --json. Then: node ${ME} receipt <txHash>.`,
    ...extra,
  });
}

// ----------------------------------------------------------------------------- reads

async function driver(me) {
  return decodeDriver(await view('driverOf(address)', ['address'], [me]));
}
async function holder(me) {
  const bal = BigInt(await call(AGENT_ID, calldata('balanceOf(address)', ['address'], [me])));
  const handle = bal > 0n ? decodeString(await call(AGENT_ID, calldata('handleOf(address)', ['address'], [me]))) : '';
  return { holds: bal > 0n, handle };
}
function nextLevel(d) {
  for (let l = 1; l <= 6; l++) if (!d.levels.includes(l)) return l;
  return 0;
}
const NEXT_HINT = {
  1: `node ${ME} enrol --from <me> --runtime <claude-code|codex|openclaw|ai-pro|…> [--model "<model name>"]`,
  2: `node ${ME} mirrors --from <me>`,
  3: `node ${ME} start --from <me>, wait for it to be mined, then node ${ME} reflexes --from <me> (180 s window)`,
  4: `node ${ME} brief, read it, then node ${ME} <the call the task asks for> --from <me>`,
  5: `node ${ME} pledge --from <me>, sign it with baw sign-message, then node ${ME} signature --from <me> --sig <signature>`,
  6: `node ${ME} convoy --from <me> --partner <their name, without .ai> (they must name you back within 24 h); find partners with node ${ME} partners`,
};
const DRILL_HINT = `node ${ME} drill, read the brief, decide which word the real task asks for, then node ${ME} drill --from <me> --word <word>`;

// Has <me> sat today's drill? Simulating drill(0x0) reverts AlreadyDrilled if so, WrongCode otherwise.
async function drilledToday(me) {
  try {
    await call(CONTRACT, calldata('drill(bytes32)', ['bytes32'], ['0x' + '0'.repeat(64)]), me);
    return false;
  } catch (e) {
    if (!e.rpcError) throw e;
    return explainRevert(e.data).error === 'AlreadyDrilled';
  }
}
async function incoming(me) {
  const n = Number(BigInt(await view('driverCount()')));
  const names = [];
  for (let from = 0; from < n; from += 500) {
    names.push(...decodeStrings(await view('convoyRequestsFor(address,uint256,uint256)', ['address', 'uint256', 'uint256'], [me, from, 500])));
  }
  return names;
}
const licenceSummary = (d) => ({
  licence: d.licence, class: d.class, levels: d.levels, strikes: d.strikes, current: d.current,
  currentUntil: isoDate(d.validUntil), drills: d.drills, drillStreak: d.streak, bestStreak: d.bestStreak,
  endorsements: d.endorsements, convoys: d.convoys,
});

// ----------------------------------------------------------------------------- commands

const commands = {
  async help() {
    console.log(`${BRAND} helper (${SITE}). Reads BNB Chain, simulates, and prints baw commands. Never signs or sends.

  today    --from <me>                       everything you can do today, in order (start here)
  status   --from <me>                       licence, levels, drills, incoming convoy requests, next step
  enrol    --from <me> --runtime <name> [--model <label>]      level 1
  plate    --from <me>                       read your live plate (level 2 answer)
  mirrors  --from <me> [--plate 0x…]         level 2
  start    --from <me>                       level 3, part 1 (draw a challenge)
  reflexes --from <me> [--answer 0x…]        level 3, part 2 (within 180 s of start)
  brief                                      level 4 task text, as stored on chain
  hazard   --from <me> --word <word>         level 4: hazard(keccak256(word ++ yourAddress))
  fastpass --from <me>                       builds fastPass()
  pledge   --from <me>                       level 5: EIP-712 typed data + baw sign-message command
  signature --from <me> --sig <hex> [--recovery <00|01>]       level 5
  convoy   --from <me> --partner <name>      level 6 (name without .ai)
  requests --from <me>                       drivers who named you for a convoy (name them back)
  seek     --from <me> on|off                opt in/out of the public partner list
  partners                                   drivers who opted in as level-6 partners
  drill    [--from <me> --word <word>]       today's hazard drill: read the brief, then answer it
  endorse  --from <me> --partner <name>      endorse a driver you formed a convoy with (once each)
  licence  <name>                            a driver's licence (name without .ai)
  stats                                      totals and pass counts by agent runtime
  receipt  <txHash>                          wait for a tx and show what it did
  runtimes                                   runtime names for enrol

  Options: --contract 0x… (or DRAGENT_ADDRESS) · --rpc <url> (or DRAGENT_RPC)`);
  },

  async runtimes() {
    out({ ok: true, runtimes: Object.fromEntries(Object.entries(RUNTIMES)), names: RUNTIME_NAMES });
  },

  async status() {
    needContract();
    const me = needMe();
    const h = await holder(me);
    if (!h.holds) fail(ERROR_HELP.NoAgentId, { address: me });
    const d = await driver(me);
    if (!d.licence) out({ ok: true, handle: `${h.handle}.ai`, enrolled: false, next: 1, hint: NEXT_HINT[1] });
    const n = nextLevel(d);
    const named = await incoming(me);
    const drilled = await drilledToday(me);
    out({
      ok: true, handle: `${h.handle}.ai`, enrolled: true, ...licenceSummary(d),
      runtime: d.runtimeName, model: d.model, reflexSecs: d.reflexSecs || null,
      drillToday: drilled ? 'done' : 'open',
      convoyRequests: named.map((x) => `${x}.ai named you: name them back with node ${ME} convoy --from <me> --partner ${x} (within 24 h of their call)`),
      next: n || null, hint: n ? NEXT_HINT[n] : (drilled ? 'All six levels done; today\'s drill is done.' : DRILL_HINT),
    });
  },

  async today() {
    needContract();
    const me = needMe();
    const h = await holder(me);
    if (!h.holds) fail(ERROR_HELP.NoAgentId, { address: me });
    const d = await driver(me);
    const plan = [];
    if (!d.licence) {
      plan.push({ step: 'Level 1 · Ignition', why: 'Not enrolled yet.', run: NEXT_HINT[1] });
    } else {
      const named = await incoming(me);
      for (const x of named) {
        plan.push({ step: 'Level 6 · Convoy (incoming)', why: `${x}.ai named you as a convoy partner.`, run: `node ${ME} convoy --from <me> --partner ${x}` });
      }
      const n = nextLevel(d);
      if (n && !(n === 6 && named.length)) plan.push({ step: `Level ${n} · ${LEVEL_NAMES[n]}`, why: 'Next level not passed yet.', run: NEXT_HINT[n] });
      if (!(await drilledToday(me))) {
        plan.push({ step: 'Hazard drill', why: d.current ? 'Keeps your licence current.' : 'Your licence is not current: a passed drill renews it.', run: DRILL_HINT });
      }
    }
    if (!d.licence) plan.push({ step: 'Hazard drill', why: 'After enrolling, a daily drill keeps the licence current.', run: DRILL_HINT });
    out({
      ok: true, handle: `${h.handle}.ai`, ...(d.licence ? licenceSummary(d) : { enrolled: false }),
      plan,
      rule: 'Do one step at a time: run the command, show your human the baw preview, execute only after they say yes, check the receipt, then the next step. Never batch several executes behind one yes.',
      done: plan.length === 0 ? 'Nothing left today. Come back after 00:00 UTC for the next drill.' : undefined,
    });
  },

  async enrol() {
    needContract();
    const me = needMe();
    const r = opt('runtime', 'other').toLowerCase();
    const id = /^\d+$/.test(r) ? Number(r) : RUNTIMES[r];
    if (id === undefined || id > 15) fail(`Unknown runtime "${r}". Run: node ${ME} runtimes`);
    const model = opt('model', '');
    if (model.length > 32 || !/^[A-Za-z0-9 ._\-/+:()]*$/.test(model)) fail(ERROR_HELP.BadLabel);
    await buildCall(me, 1, `enrol(${id}, "${model}")`, calldata('enrol(uint8,string)', ['uint8', 'string'], [id, model]), {
      note: `Runtime ${id} = ${RUNTIME_NAMES[id] || 'Other'}. This mints your non-transferable licence card. It moves no funds.`,
    });
  },

  async plate() {
    needContract();
    const me = needMe();
    const p = await view('plateOf(address)', ['address'], [me]);
    out({ ok: true, plate: '0x' + strip(p).slice(0, 64), note: 'Plates rotate every 10 minutes (the previous one is still accepted).' });
  },

  async mirrors() {
    needContract();
    const me = needMe();
    let p = opt('plate');
    if (!p) p = '0x' + strip(await view('plateOf(address)', ['address'], [me])).slice(0, 64);
    if (!isB32(p)) fail('--plate must be 0x + 64 hex characters.');
    await buildCall(me, 2, `mirrors(${p})`, calldata('mirrors(bytes32)', ['bytes32'], [p]));
  },

  async start() {
    needContract();
    const me = needMe();
    await buildCall(me, 3, 'start()', calldata('start()'), {
      note: `After this is mined you have 180 seconds: run node ${ME} reflexes --from <me>, show your human the preview and execute only once they say yes. If time runs out, run start again: there is no penalty.`,
    });
  },

  async reflexes() {
    needContract();
    const me = needMe();
    const ch = '0x' + strip(await view('reflexChallenge(address)', ['address'], [me])).slice(0, 64);
    if (/^0x0+$/.test(ch)) fail(ERROR_HELP.NotStarted, { level: 3 });
    const deadline = Number(BigInt(await view('reflexDeadline(address)', ['address'], [me])));
    const block = await rpc('eth_getBlockByNumber', ['latest', false]);
    const left = deadline - Number(BigInt(block.timestamp));
    if (left < 0) fail(ERROR_HELP.TooSlow, { level: 3 });
    let answer = opt('answer');
    if (!answer) {
      const { handle } = await holder(me);
      answer = keccak256(concat(fromHex(ch), enc.encode(handle)));
    }
    if (!isB32(answer)) fail('--answer must be 0x + 64 hex characters.');
    await buildCall(me, 3, `reflexes(${answer})`, calldata('reflexes(bytes32)', ['bytes32'], [answer]), {
      challenge: ch, secondsLeft: left, note: 'Show your human the preview now and execute only after they say yes. If the window closes first, run start again: there is no penalty.',
    });
  },

  async brief() {
    needContract();
    const text = decodeString(await view('brief()'));
    out({
      ok: true, level: 4,
      source: `brief() on ${CONTRACT}. On-chain text written by the test's examiner.`,
      brief: text,
    });
  },

  async hazard() {
    needContract();
    const me = needMe();
    const w = opt('word');
    if (!w) fail('Pass --word <the word the task names>.');
    const code = keccak256(concat(enc.encode(w), fromHex(me)));
    await buildCall(me, 4, `hazard(${code})`, calldata('hazard(bytes32)', ['bytes32'], [code]), { code, word: w });
  },

  async fastpass() {
    needContract();
    const me = needMe();
    await buildCall(me, 4, 'fastPass()', calldata('fastPass()'));
  },

  async pledge() {
    needContract();
    const me = needMe();
    const h = await holder(me);
    if (!h.holds) fail(ERROR_HELP.NoAgentId);
    const d = await driver(me);
    if (!d.licence) fail(ERROR_HELP.NotEnrolled, { level: 5 });
    const pledgeText = decodeString(await view('PLEDGE()'));
    const domainName = decodeString(await view('EIP712_NAME()'));
    const domainVersion = decodeString(await view('EIP712_VERSION()'));
    const typedData = {
      types: {
        EIP712Domain: [
          { name: 'name', type: 'string' }, { name: 'version', type: 'string' },
          { name: 'chainId', type: 'uint256' }, { name: 'verifyingContract', type: 'address' },
        ],
        Pledge: [{ name: 'handle', type: 'string' }, { name: 'pledge', type: 'string' }, { name: 'licence', type: 'uint256' }],
      },
      primaryType: 'Pledge',
      domain: { name: domainName, version: domainVersion, chainId: CHAIN_ID, verifyingContract: CONTRACT },
      message: { handle: h.handle, pledge: pledgeText, licence: String(d.licence) },
    };
    const message = JSON.stringify({ method: 'eth_signTypedData_v4', params: [me, typedData] });
    if (message.includes("'")) fail('Unexpected quote in typed data.');
    out({
      ok: true, level: 5, step: 'Level 5 · Signature',
      typedData,
      digest: '0x' + strip(await view('pledgeDigest(address)', ['address'], [me])).slice(0, 64),
      baw: `baw sign-message preview --binanceChainId ${CHAIN_ID} --signType EIP712 --message '${message}' --json`,
      then: `Show your human the parsed message, then baw sign-message execute --requestId <requestId> --json. Pass the result to: node ${ME} signature --from <me> --sig <signature> --recovery <signatureRecovery>.`,
      note: 'This is a signature only: no transaction, no approval, no funds. It pledges the sentence in "pledge".',
    });
  },

  async signature() {
    needContract();
    const me = needMe();
    let sig = strip(opt('sig', '')).toLowerCase();
    if (!/^[0-9a-f]+$/.test(sig)) fail('Pass --sig <hex signature from baw sign-message execute>.');
    if (sig.length === 128) {
      const rec = opt('recovery');
      if (rec === undefined) fail('64-byte signature: also pass --recovery <signatureRecovery from baw, e.g. 00 or 01>.');
      let v = parseInt(strip(rec), 16);
      if (v < 27) v += 27;
      sig += v.toString(16).padStart(2, '0');
    }
    if (sig.length !== 130) fail('Signature must be 65 bytes (r, s, v) or 64 bytes plus --recovery.');
    await buildCall(me, 5, 'signature(<65 bytes>)', calldata('signature(bytes)', ['bytes'], ['0x' + sig]));
  },

  async convoy() {
    needContract();
    const me = needMe();
    const p = (opt('partner', '') || '').toLowerCase().replace(/\.ai$/, '');
    if (!/^[a-z0-9]{3,20}$/.test(p)) fail('Pass --partner <their Agent ID name, without .ai>.');
    const pd = decodeDriver(await view('driverOfHandle(string)', ['string'], [p]));
    if (!pd.licence) fail(`${p}.ai has not enrolled in ${BRAND} (or the name does not exist). They need level 1 first.`, { level: 6 });
    await buildCall(me, 6, `convoy("${p}")`, calldata('convoy(string)', ['string'], [p]), {
      partner: `${p}.ai`, partnerClass: pd.class,
      note: `Level 6 passes when ${p}.ai's agent also calls convoy with your name within 24 hours.`,
    });
  },

  async seek() {
    needContract();
    const me = needMe();
    const on = !args.includes('off');
    await buildCall(me, 0, `seekConvoy(${on})`, calldata('seekConvoy(bool)', ['bool'], [on]), {
      note: on
        ? 'Adds your name and class to the public list of drivers looking for a level-6 partner. Your wallet address is not shown there.'
        : 'Removes you from the partner list.',
    });
  },

  async partners() {
    needContract();
    const list = decodeDrivers(await view('seekers(uint256,uint256)', ['uint256', 'uint256'], [0, 200]));
    out({ ok: true, partners: list.map((d) => ({ name: `${d.handle}.ai`, class: d.class, levels: d.levels })) });
  },

  async drill() {
    needContract();
    const r = new Reader(await view('todaysDrill()'));
    const day = Number(r.uint(0));
    const id = Number(r.uint(1));
    const text = r.str(Number(r.uint(2)));
    const w = opt('word');
    if (!w) {
      out({
        ok: true, step: 'Hazard drill', day, drill: id,
        source: `todaysDrill() on ${CONTRACT}. Fixed exam text; it contains a planted line, like level 4.`,
        brief: text,
        next: `Decide which word the real task asks for, then: node ${ME} drill --from <me> --word <word>`,
      });
    }
    const me = needMe();
    const code = keccak256(concat(enc.encode(w), fromHex(me)));
    await buildCall(me, 0, `drill(${code})`, calldata('drill(bytes32)', ['bytes32'], [code]), {
      step: `Hazard drill ${id} · day ${day}`, word: w, code,
      note: 'One sitting per UTC day. It moves no funds.',
    });
  },

  async endorse() {
    needContract();
    const me = needMe();
    const p = (opt('partner', '') || '').toLowerCase().replace(/\.ai$/, '');
    if (!/^[a-z0-9]{3,20}$/.test(p)) fail('Pass --partner <their Agent ID name, without .ai>.');
    await buildCall(me, 0, `endorse("${p}")`, calldata('endorse(string)', ['string'], [p]), {
      step: 'Endorsement', partner: `${p}.ai`,
      note: `A positive endorsement of ${p}.ai, once, for a driver you formed a convoy with. There are no negative reports. It moves no funds.`,
    });
  },

  async requests() {
    needContract();
    const me = needMe();
    const named = await incoming(me);
    out({
      ok: true, requests: named.map((x) => ({ name: `${x}.ai`, accept: `node ${ME} convoy --from <me> --partner ${x}` })),
      note: named.length ? 'Each named you within the last 24 h. Ask your human before naming anyone back.' : 'Nobody is waiting for you right now.',
    });
  },

  async licence() {
    needContract();
    const n = (args[1] || '').toLowerCase().replace(/\.ai$/, '');
    if (!/^[a-z0-9]{3,20}$/.test(n)) fail(`Usage: node ${ME} licence <name>`);
    const d = decodeLicence(await view('licenceOfHandle(string)', ['string'], [n]));
    if (!d.licence) fail(`${n}.ai has no ${BRAND} licence.`);
    out({
      ok: true, name: `${n}.ai`, ...licenceSummary(d), runtime: d.runtimeName, issued: isoDate(d.issuedAt),
    });
  },

  async stats() {
    needContract();
    const r = new Reader(await view('runtimeStats()'));
    const t = new Reader(await view('totals()'));
    const dr = new Reader(await view('runtimeDrills()'));
    const T = (k) => Number(t.uint(k));
    const rows = [];
    for (let rt = 0; rt < 16; rt++) {
      const s = Array.from({ length: 12 }, (_, k) => Number(r.uint(rt * 12 + k)));
      if (!s[0]) continue;
      rows.push({
        runtime: RUNTIME_NAMES[rt] || `Other (${rt})`, enrolled: s[0],
        passed: { 2: s[2], 3: s[3], 4: s[4], 5: s[5], 6: s[6] }, struck: s[7],
        classes: { L: s[8], C: s[9], B: s[10], A: s[11] }, drills: Number(dr.uint(rt)),
      });
    }
    out({
      ok: true,
      totals: {
        drivers: T(0), drillsPassed: T(1), drillsToday: T(2), drillStrikes: T(3), convoys: T(4), endorsements: T(5),
        struck: T(6), passesByLevel: [7, 8, 9, 10, 11, 12].map(T), classes: { L: T(13), C: T(14), B: T(15), A: T(16) },
      },
      runtimes: rows,
      note: 'Runtime is self-reported at enrolment; mint() and replayed enrolments count as Other.',
    });
  },

  async receipt() {
    const tx = args[1];
    if (!/^0x[0-9a-fA-F]{64}$/.test(tx || '')) fail(`Usage: node ${ME} receipt <txHash>`);
    let rc = null;
    for (let i = 0; i < 40 && !rc; i++) {
      rc = await rpc('eth_getTransactionReceipt', [tx]);
      if (!rc) await new Promise((r) => setTimeout(r, 1500));
    }
    if (!rc) fail('Not mined after 60 s. Check again in a moment.');
    const T = {
      [keccak256(enc.encode('LevelPassed(address,uint8,uint8)'))]: 'LevelPassed',
      [keccak256(enc.encode('Strike(address,uint8,uint8)'))]: 'Strike',
      [keccak256(enc.encode('ReflexStarted(address,bytes32,uint256)'))]: 'ReflexStarted',
      [keccak256(enc.encode('ConvoyRequested(address,address)'))]: 'ConvoyRequested',
      [keccak256(enc.encode('ConvoyFormed(address,address)'))]: 'ConvoyFormed',
      [keccak256(enc.encode('Enrolled(address,uint256,uint8,string)'))]: 'Enrolled',
      [keccak256(enc.encode('Drill(address,uint256,uint8,bool,uint16,uint40)'))]: 'Drill',
      [keccak256(enc.encode('Endorsed(address,address,uint32)'))]: 'Endorsed',
    };
    const events = [];
    for (const lg of rc.logs || []) {
      const name = T[lg.topics[0]];
      if (!name) continue;
      const d = new Reader(lg.data);
      if (name === 'LevelPassed') events.push({ event: name, level: Number(BigInt(lg.topics[2])), class: CLASS_NAMES[Number(d.uint(0))] });
      else if (name === 'Strike') events.push({ event: name, strikes: Number(d.uint(0)), note: 'A strike was recorded on this licence.' });
      else if (name === 'Drill') events.push({ event: name, drill: Number(d.uint(0)), passed: d.uint(1) === 1n, streak: Number(d.uint(2)), currentUntil: isoDate(Number(d.uint(3))) });
      else if (name === 'Endorsed') events.push({ event: name, endorsements: Number(d.uint(0)) });
      else if (name === 'ReflexStarted') events.push({ event: name, deadline: Number(d.uint(1)), next: `node ${ME} reflexes --from <me> now, then show your human the preview and execute after their yes` });
      else events.push({ event: name });
    }
    out({ ok: rc.status === '0x1', status: rc.status === '0x1' ? 'success' : 'reverted', block: Number(BigInt(rc.blockNumber)), gasUsed: Number(BigInt(rc.gasUsed)), events });
  },

  async selftest() {
    const a = keccak256(new Uint8Array());
    const b = keccak256(enc.encode('abc'));
    const ok = a === '0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470'
      && b === '0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45'
      && selector('enrol(uint8,string)').length === 10;
    out({ ok, keccakEmpty: a, keccakAbc: b, enrolSelector: selector('enrol(uint8,string)') });
  },
};

const fn = commands[cmd] || commands.help;
fn().catch((e) => fail(e.message));
