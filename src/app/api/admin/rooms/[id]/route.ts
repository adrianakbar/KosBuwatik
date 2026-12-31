import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureDb } from "@/lib/db";
import { mapRoom } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    status?: string;
    price?: number;
    notes?: string;
    floor?: number;
  };
  const pool = await ensureDb();
  const curRes = await pool.query("SELECT * FROM kos_rooms WHERE id = $1", [
    context.params.id,
  ]);
  const cur = curRes.rows[0];
  if (!cur) {
    return NextResponse.json({ error: "Kamar tidak ditemukan." }, { status: 404 });
  }

  const status =
    body.status === "terisi" ||
    body.status === "kosong" ||
    body.status === "perbaikan"
      ? body.status
      : cur.status;
  const price =
    body.price !== undefined ? Math.max(0, Number(body.price)) : cur.price;
  const notes = body.notes !== undefined ? String(body.notes) : cur.notes;
  const floor =
    body.floor !== undefined ? Math.max(1, Number(body.floor)) : cur.floor;

  const res = await pool.query(
    `UPDATE kos_rooms SET status=$2, price=$3, notes=$4, floor=$5 WHERE id=$1 RETURNING *`,
    [context.params.id, status, price, notes, floor]
  );

  return NextResponse.json({ ok: true, room: mapRoom(res.rows[0]) });
}

export async function DELETE(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const pool = await ensureDb();
  await pool.query("DELETE FROM kos_rooms WHERE id = $1", [context.params.id]);
  return NextResponse.json({ ok: true });
}
