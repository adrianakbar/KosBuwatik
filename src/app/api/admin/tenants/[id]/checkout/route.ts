import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const pool = await ensureDb();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const tRes = await client.query(
      "SELECT room_id FROM kos_tenants WHERE id = $1 LIMIT 1",
      [context.params.id]
    );
    if (!tRes.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { error: "Penghuni tidak ditemukan." },
        { status: 404 }
      );
    }
    const roomId = tRes.rows[0].room_id as string | null;
    await client.query("UPDATE kos_tenants SET active = FALSE WHERE id = $1", [
      context.params.id,
    ]);
    if (roomId) {
      await client.query(
        "UPDATE kos_rooms SET status = 'kosong' WHERE id = $1",
        [roomId]
      );
    }
    await client.query("COMMIT");
    return NextResponse.json({ ok: true });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
