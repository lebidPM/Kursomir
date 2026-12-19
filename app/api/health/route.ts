import { connection } from "next/server";
import { getHealthReport } from "@/lib/health";

export async function GET() {
  // Always check at request time, never at build time.
  await connection();
  const report = await getHealthReport();
  return Response.json(report, {
    status: report.db.ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
