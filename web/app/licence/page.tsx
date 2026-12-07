import { redirect } from "next/navigation";

export default async function Open({ searchParams }: { searchParams: Promise<{ name?: string }> }) {
  const n = ((await searchParams).name || "").toLowerCase().trim().replace(/\.ai$/, "");
  redirect(/^[a-z0-9]{3,20}$/.test(n) ? `/licence/${n}` : "/#board");
}
