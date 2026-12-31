import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const pool = await ensureDb();
  await pool.query("DELETE FROM kos_expenses WHERE id = $1", [
    context.params.id,
  ]);
  return NextResponse.json({ ok: true });
}
