import { createPublicClient, fallback, http } from "viem";
import { bsc } from "viem/chains";
import { lplateAbi } from "./abi";
import { CONTRACT, DEFAULT_RPCS, IS_LIVE, RPCS, runtimeName, CLASS_NAMES } from "./config";

// Read-only. Only contract view functions and counters; no getLogs, so any public node works.

const client = createPublicClient({
  chain: bsc,
  // Several public nodes; viem moves to the next one when a node fails or is slow.
  transport: fallback(
    (RPCS.length ? RPCS : DEFAULT_RPCS).map((u) => http(u, { timeout: 6_000, retryCount: 1 })),
    { retryCount: 1 },
  ),
});

export type Driver = {
  handle: string;
  licence: number;
  runtime: number;
  runtimeName: string;
  passed: number;
  levels: number[];
  strikes: number;
  klass: number;
  className: string;
  convoys: number;
  enrolledAt: number;
  lastPassAt: number;
  reflexSecs: number;
  model: string;
  /** v2 (optional): last hazard-drill round this driver sat; undefined on v1. */
  drillRound?: number;
};

type RawDriver = {
  driver: string;
  handle: string;
  licence: number;
  runtime: number;
  passed: number;
  strikes: number;
  klass: number;
  convoys: number;
  enrolledAt: number;
  lastPassAt: number;
  reflexSecs: number;
  model: string;
  drillRound?: number;
};

// The site never exposes wallet addresses: `driver` is dropped here.
function toDriver(d: RawDriver): Driver {
  return {
    handle: d.handle,
    licence: Number(d.licence),
    runtime: Number(d.runtime),
    runtimeName: runtimeName(Number(d.runtime)),
    passed: Number(d.passed),
    levels: [1, 2, 3, 4, 5, 6].filter((l) => (Number(d.passed) >> (l - 1)) & 1),
    strikes: Number(d.strikes),
    klass: Number(d.klass),
    className: CLASS_NAMES[Number(d.klass)] ?? "–",
    convoys: Number(d.convoys),
    enrolledAt: Number(d.enrolledAt),
    lastPassAt: Number(d.lastPassAt),
    reflexSecs: Number(d.reflexSecs),
    model: d.model,
    drillRound: d.drillRound === undefined ? undefined : Number(d.drillRound),
  };
}

/** True when the ABI in lib/abi.ts has a function with this name (v2 features switch on by themselves). */
const hasFn = (name: string) => (lplateAbi as readonly { type: string; name?: string }[]).some((f) => f.type === "function" && f.name === name);

// Short in-process cache. Stores the promise, so parallel callers (page + metadata + OG image) share one read.
const cache = new Map<string, { at: number; value: Promise<unknown> }>();
function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as Promise<T>;
  const value = fn();
  cache.set(key, { at: Date.now(), value });
  value.catch(() => cache.delete(key)); // never cache a failure
  return value;
}

const addr = CONTRACT as `0x${string}`;

// Raw rows keep the wallet address for server-side matching only (convoy requests). Never returned to pages.
function getRawDrivers(): Promise<RawDriver[]> {
  return cached("raw", 20_000, async () => {
    const n = Number(await client.readContract({ address: addr, abi: lplateAbi, functionName: "driverCount" }));
    const out: RawDriver[] = [];
    const page = 150;
    for (let from = 0; from < n; from += page) {
      const rows = (await client.readContract({
        address: addr,
        abi: lplateAbi,
        functionName: "drivers",
        args: [BigInt(from), BigInt(page)],
      })) as readonly RawDriver[];
      out.push(...rows);
    }
    return out;
  });
}

export async function getDrivers(): Promise<Driver[]> {
  if (!IS_LIVE) return [];
  return (await getRawDrivers()).map(toDriver);
}

export type ConvoyRequest = { from: string; to: string };

/**
 * Open convoy requests between enrolled drivers, by handle only. Reads convoyRequest(driver) for every driver in one
 * multicall. A request lapses 24 h after the caller's convoy() call; the contract has no view for that time, so this
 * shows every request still stored (a formed convoy deletes both).
 */
export async function getConvoyRequests(): Promise<ConvoyRequest[]> {
  if (!IS_LIVE || !hasFn("convoyRequest")) return [];
  return cached("convoyReq", 30_000, async () => {
    const raw = await getRawDrivers();
    if (!raw.length) return [];
    const res = await client.multicall({
      allowFailure: true,
      contracts: raw.map((d) => ({ address: addr, abi: lplateAbi, functionName: "convoyRequest" as const, args: [d.driver as `0x${string}`] as const })),
    });
    const byAddr = new Map(raw.map((d) => [d.driver.toLowerCase(), d.handle]));
    const out: ConvoyRequest[] = [];
    res.forEach((r, i) => {
      if (r.status !== "success") return;
      const to = byAddr.get(String(r.result).toLowerCase());
      if (to && to !== raw[i].handle) out.push({ from: raw[i].handle, to });
    });
    return out;
  });
}

/** Requests naming this handle (someone is waiting for them to name back). */
export async function getIncoming(handle: string): Promise<string[]> {
  try {
    return (await getConvoyRequests()).filter((r) => r.to === handle).map((r) => r.from);
  } catch {
    return [];
  }
}

/**
 * Hazard drills (v2): current round, or null while the contract does not have them. Detected from the ABI, so v1
 * makes no extra RPC call.
 */
export async function getDrillRound(): Promise<number | null> {
  if (!IS_LIVE || !hasFn("drillRound")) return null;
  try {
    return await cached("drillRound", 60_000, async () =>
      Number(await client.readContract({ address: addr, abi: lplateAbi as never, functionName: "drillRound" as never })),
    );
  } catch {
    return null;
  }
}

export async function getDriver(handle: string): Promise<Driver | null> {
  if (!IS_LIVE || !/^[a-z0-9]{3,20}$/.test(handle)) return null;
  return cached(`driver:${handle}`, 15_000, async () => {
    const d = (await client.readContract({
      address: addr,
      abi: lplateAbi,
      functionName: "driverOfHandle",
      args: [handle],
    })) as RawDriver;
    return Number(d.licence) === 0 ? null : toDriver(d);
  });
}

export async function getSeekers(): Promise<Driver[]> {
  if (!IS_LIVE) return [];
  return cached("seekers", 20_000, async () => {
    const rows = (await client.readContract({
      address: addr,
      abi: lplateAbi,
      functionName: "seekers",
      args: [0n, 300n],
    })) as readonly RawDriver[];
    return rows.map(toDriver);
  });
}

export type RuntimeRow = {
  runtime: number;
  name: string;
  enrolled: number;
  passed: number[]; // index 1..6
  struck: number;
  classes: { L: number; C: number; B: number; A: number };
};

export async function getRuntimeStats(): Promise<RuntimeRow[]> {
  if (!IS_LIVE) return [];
  return cached("stats", 20_000, async () => {
    const s = (await client.readContract({
      address: addr,
      abi: lplateAbi,
      functionName: "runtimeStats",
    })) as readonly (readonly number[])[];
    const rows: RuntimeRow[] = [];
    s.forEach((r, i) => {
      const v = r.map(Number);
      if (!v[0]) return;
      rows.push({
        runtime: i,
        name: runtimeName(i),
        enrolled: v[0],
        passed: [0, v[1], v[2], v[3], v[4], v[5], v[6]],
        struck: v[7],
        classes: { L: v[8], C: v[9], B: v[10], A: v[11] },
      });
    });
    return rows.sort((a, b) => b.enrolled - a.enrolled);
  });
}

export async function getBrief(): Promise<string> {
  if (!IS_LIVE) return "";
  return cached("brief", 60_000, async () =>
    String(await client.readContract({ address: addr, abi: lplateAbi, functionName: "brief" })),
  );
}

/** Leaderboard order: class, then levels, then fewer strikes, then faster reflexes, then earlier licence. */
export function rank(ds: Driver[]): Driver[] {
  return [...ds].sort(
    (a, b) =>
      b.klass - a.klass ||
      b.levels.length - a.levels.length ||
      a.strikes - b.strikes ||
      (a.reflexSecs || 1e9) - (b.reflexSecs || 1e9) ||
      a.licence - b.licence,
  );
}

export type Live = {
  drivers: Driver[];
  stats: RuntimeRow[];
  error: string;
};

/** Everything the live sections need, in two view calls (plus one page of drivers per 150). Never throws. */
export async function getLive(): Promise<Live> {
  if (!IS_LIVE) return { drivers: [], stats: [], error: "" };
  try {
    const [drivers, stats] = await Promise.all([getDrivers(), getRuntimeStats()]);
    return { drivers, stats, error: "" };
  } catch (e) {
    return { drivers: [], stats: [], error: (e as Error).message.split("\n")[0].slice(0, 160) };
  }
}

export type Totals = { drivers: number; classA: number; passedAll: number; struck: number; runtimes: number; passRateA: number };

export function totals(l: Live): Totals {
  const d = l.drivers;
  const classA = d.filter((x) => x.klass === 4).length;
  return {
    drivers: d.length,
    classA,
    passedAll: d.filter((x) => x.levels.length === 6).length,
    struck: d.filter((x) => x.strikes > 0).length,
    runtimes: l.stats.length,
    passRateA: d.length ? Math.round((100 * classA) / d.length) : 0,
  };
}

export const pct = (n: number, d: number) => (d ? Math.round((100 * n) / d) : 0);
