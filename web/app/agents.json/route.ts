import { agentsJson } from "@/lib/machine";

export const dynamic = "force-static";

export function GET() {
  return Response.json(agentsJson(), { headers: { "access-control-allow-origin": "*", "cache-control": "public, max-age=300" } });
}
