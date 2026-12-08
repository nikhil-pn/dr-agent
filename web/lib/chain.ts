import { createPublicClient, fallback, http } from "viem";
import { bsc } from "viem/chains";
import { licenceAbi, licenceAbiV1 } from "./abi";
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
  /** v2 only (undefined on v1): hazard drills passed, streak, licence currency, endorsements. */
  drills?: number;
  streak?: number;
  bestStreak?: number;
  validUntil?: number;
  current?: boolean;
  endorsements?: number;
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
  drills?: number;
  streak?: number;
  bestStreak?: number;
  validUntil?: number;
  current?: boolean;
  endorsements?: number;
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
    ...(d.drills === undefined
      ? {}
      : {
          drills: Number(d.drills),
          streak: Number(d.streak),
          bestStreak: Number(d.bestStreak),
          validUntil: Number(d.validUntil),
          current: Boolean(d.current),
          endorsements: Number(d.endorsements),
        }),
  };
}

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

/**
 * Contract version at NEXT_PUBLIC_LPLATE_ADDRESS: 2 when todaysDrill() answers (DrivingLicence), else 1 (LPlate).
 * A revert means v1 and is cached; a network failure throws and is retried on the next request.
 */
export function getVersion(): Promise<1 | 2> {
  if (!IS_LIVE) return Promise.resolve(1);
  return cached("version", 10 * 60_000, async () => {
    try {
      await client.readContract({ address: addr, abi: licenceAbi, functionName: "todaysDrill" });
      return 2 as const;
    } catch (e) {
      const m = String((e as Error)?.message || e);
      if (/revert|returned no data|execution reverted|does not have the function/i.test(m)) return 1 as const;
      throw e;
    }
  });
}

/** Read with the ABI that matches the deployed version (v1 decoders cannot read v2-only functions). */
async function read<T>(functionName: string, args: readonly unknown[] = []): Promise<T> {
  const v = await getVersion();
  return (await client.readContract({
    address: addr,
    abi: (v === 2 ? licenceAbi : licenceAbiV1) as never,
    functionName: functionName as never,
    args: args as never,
  })) as T;
}

// Raw rows keep the wallet address for server-side matching only (convoy requests). Never returned to pages.
function getRawDrivers(): Promise<RawDriver[]> {
  return cached("raw", 20_000, async () => {
    const n = Number(await read<bigint>("driverCount"));
    const out: RawDriver[] = [];
    const page = 150;
    for (let from = 0; from < n; from += page) {
      const rows = await read<readonly RawDriver[]>("drivers", [BigInt(from), BigInt(page)]);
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
  if (!IS_LIVE) return [];
  return cached("convoyReq", 30_000, async () => {
    const raw = await getRawDrivers();
    if (!raw.length) return [];
    const res = await client.multicall({
      allowFailure: true,
      contracts: raw.map((d) => ({ address: addr, abi: licenceAbiV1, functionName: "convoyRequest" as const, args: [d.driver as `0x${string}`] as const })),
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
  if (!IS_LIVE) return [];
  try {
    if ((await getVersion()) === 2) {
      // v2: names of drivers whose request names you, inside the 24 h window. The address stays server-side.
      const me = (await getRawDrivers()).find((d) => d.handle === handle);
      if (!me) return [];
      return cached(`incoming:${handle}`, 30_000, async () =>
        [...(await read<readonly string[]>("convoyRequestsFor", [me.driver, 0n, 50n]))].filter(Boolean),
      );
    }
    return (await getConvoyRequests()).filter((r) => r.to === handle).map((r) => r.from);
  } catch {
    return [];
  }
}

export type DrillToday = { day: number; id: number; brief: string; drillsToday: number; drills: number; strikes: number; endorsements: number; convoys: number };

/** Hazard drills (v2 only): today's drill (same for everyone, day % 8) and the counters. null on v1 or on error. */
export async function getDrillToday(): Promise<DrillToday | null> {
  if (!IS_LIVE) return null;
  try {
    if ((await getVersion()) !== 2) return null;
    return await cached("drillToday", 60_000, async () => {
      const [t, d] = await Promise.all([
        read<{ drills: bigint; drillsToday: bigint; drillStrikes: bigint; convoys: bigint; endorsements: bigint }>("totals"),
        read<readonly [bigint, bigint, string]>("todaysDrill"),
      ]);
      return {
        day: Number(d[0]),
        id: Number(d[1]),
        brief: String(d[2]),
        drillsToday: Number(t.drillsToday),
        drills: Number(t.drills),
        strikes: Number(t.drillStrikes),
        endorsements: Number(t.endorsements),
        convoys: Number(t.convoys),
      };
    });
  } catch {
    return null;
  }
}

export async function getDriver(handle: string): Promise<Driver | null> {
  if (!IS_LIVE || !/^[a-z0-9]{3,20}$/.test(handle)) return null;
  return cached(`driver:${handle}`, 15_000, async () => {
    const d = await read<RawDriver>("driverOfHandle", [handle]);
    return Number(d.licence) === 0 ? null : toDriver(d);
  });
}

export async function getSeekers(): Promise<Driver[]> {
  if (!IS_LIVE) return [];
  return cached("seekers", 20_000, async () => {
    const rows = await read<readonly RawDriver[]>("seekers", [0n, 300n]);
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
    const s = await read<readonly (readonly number[])[]>("runtimeStats");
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
    String(await read<string>("brief")),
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
