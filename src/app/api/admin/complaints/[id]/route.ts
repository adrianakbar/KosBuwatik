import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureDb } from "@/lib/db";
import { mapComplaint } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    status?: string;
    managerNote?: string;
  };
  const pool = await ensureDb();
  const curRes = await pool.query(
    "SELECT * FROM kos_complaints WHERE id = $1 LIMIT 1",
    [context.params.id]
  );
  const cur = curRes.rows[0];
  if (!cur) {
    return NextResponse.json(
      { error: "Laporan tidak ditemukan." },
      { status: 404 }
    );
  }
  const status =
    body.status === "baru" ||
    body.status === "diproses" ||
    body.status === "selesai"
      ? body.status
      : cur.status;
  const note =
    body.managerNote !== undefined ? String(body.managerNote) : cur.manager_note;

  const res = await pool.query(
    `UPDATE kos_complaints SET status = $2, manager_note = $3 WHERE id = $1 RETURNING *`,
    [context.params.id, status, note]
  );
  return NextResponse.json({ ok: true, complaint: mapComplaint(res.rows[0]) });
}
