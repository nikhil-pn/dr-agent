import { BRAND as brand } from "./brand";

export const BRAND = brand;
export const CONTRACT = (process.env.NEXT_PUBLIC_LPLATE_ADDRESS || "").trim() as `0x${string}` | "";
export const AGENT_ID = "0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F";
export const RPCS = (process.env.LPLATE_RPC || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
export const DEFAULT_RPCS = [
  "https://bsc-dataseed.bnbchain.org",
  "https://bsc-dataseed1.defibit.io",
  "https://bsc.publicnode.com",
];
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || brand.site).replace(/\/$/, "");
export const REPO_URL = (process.env.NEXT_PUBLIC_REPO_URL || "https://github.com/nikhil-pn/dr-agent").trim().replace(/\/$/, "");
export const HAS_REPO = /^https:\/\/github\.com\/[^/]+\/[^/]+/.test(REPO_URL);
export const BSCSCAN = "https://bscscan.com";
export const IS_LIVE = /^0x[0-9a-fA-F]{40}$/.test(CONTRACT);
export const CONTRACT_URL = IS_LIVE ? `${BSCSCAN}/address/${CONTRACT}` : "";
/** Example consumer contract (contracts/src/examples/FastLane.sol): drive() only for a current Class A licence. */
export const FASTLANE = (process.env.NEXT_PUBLIC_FASTLANE_ADDRESS || "").trim();
export const FASTLANE_URL = /^0x[0-9a-fA-F]{40}$/.test(FASTLANE) ? `${BSCSCAN}/address/${FASTLANE}` : "";
export const short = (a: string) => (a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a);

/** Team shown on the site. Edit here. */
export const TEAM = [
  { name: "Nikhil P N", role: "Contract, skill, site", href: "https://github.com/nikhil-pn" },
];
export const STUDIO = { name: "Exprmnts", href: "https://exprmnts.xyz" };

export const RUNTIME_NAMES = [
  "Other",
  "Binance AI Pro",
  "Claude Code",
  "Codex CLI",
  "OpenClaw",
  "Gemini CLI",
  "Hermes",
  "Claude Desktop",
  "Cursor",
  "Own agent",
];
export const runtimeName = (r: number) => RUNTIME_NAMES[r] ?? "Other";
export const CLASS_NAMES = ["–", "L", "C", "B", "A"];

/** enrol(1, "") — runtime 1 = Binance AI Pro. Fixed, so it can be pasted into AI Pro. */
export const ENROL_AI_PRO_DATA =
  "0xe7d6008e000000000000000000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000000";
