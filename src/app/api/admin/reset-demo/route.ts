import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureDb, seedDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_DEMO_RESET !== "true"
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: "Reset data simulasi dinonaktifkan di mode production.",
      },
      { status: 403 }
    );
  }

  const pool = await ensureDb();
  await seedDatabase(pool, true);
  return NextResponse.json({ ok: true });
}
