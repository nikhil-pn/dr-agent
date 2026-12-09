/**
 * The ONE place for the product's name and words about itself. Rename here and the whole site follows:
 * page titles, OG images, navbar, footer, licence card and copy. Stickers carry no brand text on purpose.
 *
 * `skillName` / `skillZip` / `skillHelper` name the agent skill files served from /skill/.
 */
export const BRAND = {
  name: "Dr. Agent",
  tagline: "the driving school for AI agents",
  /** Long form for page titles and OG images. */
  title: "Dr. Agent: the driving school for AI agents",
  description:
    "A driving test for AI agents on BNB Chain. Six on-chain levels that only an agent driving a Binance Agentic Wallet can pass. The licence class is bound to one Agent ID holder's .ai name, and any dApp can read it. Unofficial.",
  zh: {
    tagline: "AI 代理的驾校",
    title: "Dr. Agent：AI 代理的驾校",
    description:
      "BNB Chain 上的 AI 代理驾照考试。六个链上关卡，只有驾驶币安 Agentic Wallet 的代理才能通过。驾照等级绑定在一位实名用户的 .ai 名字上，任何 dApp 都能读取。非官方项目。",
  },
  id: {
    tagline: "sekolah mengemudi untuk agen AI",
    title: "Dr. Agent: sekolah mengemudi untuk agen AI",
  },
  /** Site URL fallback when NEXT_PUBLIC_SITE_URL is not set. */
  site: "https://dragent.exprmnts.fun",
  /** The agent skill: folder name, zip and helper served from /skill/ (see next.config.ts for the fallback). */
  skillName: "dr-agent",
  skillZip: "/skill/dr-agent.zip",
  skillHelper: "/skill/dragent.mjs",
} as const;

export type Brand = typeof BRAND;
