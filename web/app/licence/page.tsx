import { redirect } from "next/navigation";

// GET /licence?name=alice(.ai) → /licence/alice. Read-only: the licence page shows name, class and levels only.
export default async function Open({ searchParams }: { searchParams: Promise<{ name?: string }> }) {
  const n = ((await searchParams).name || "").toLowerCase().trim().replace(/\.ai$/, "").replace(/[^a-z0-9]/g, "").slice(0, 20);
  redirect(n ? `/licence/${n}` : "/leaderboard");
}
