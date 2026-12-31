import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { hashPin } from "@/lib/auth";
import { ensureDb } from "@/lib/db";
import { mapTenant } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    name?: string;
    phone?: string;
    occupation?: string;
    emergencyContact?: string;
    roomId?: string;
    pin?: string;
    checkInDate?: string;
  };

  const pool = await ensureDb();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const curRes = await client.query(
      "SELECT * FROM kos_tenants WHERE id = $1 LIMIT 1",
      [context.params.id]
    );
    const cur = curRes.rows[0];
    if (!cur) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { error: "Penghuni tidak ditemukan." },
        { status: 404 }
      );
    }

    const nextRoomId = String(body.roomId ?? cur.room_id);
    const newPin = String(body.pin ?? "").trim();
    const pinHash = newPin ? hashPin(newPin) : String(cur.pin_hash);

    const updated = await client.query(
      `UPDATE kos_tenants SET
         name=$2, phone=$3, occupation=$4, emergency_contact=$5,
         room_id=$6, pin_hash=$7, check_in_date=$8
       WHERE id=$1 RETURNING *`,
      [
        context.params.id,
        String(body.name ?? cur.name).trim(),
        String(body.phone ?? cur.phone).trim(),
        String(body.occupation ?? cur.occupation).trim(),
        String(body.emergencyContact ?? cur.emergency_contact).trim(),
        nextRoomId,
        pinHash,
        String(body.checkInDate ?? cur.check_in_date),
      ]
    );

    if (cur.room_id && nextRoomId !== cur.room_id) {
      await client.query(
        "UPDATE kos_rooms SET status = 'kosong' WHERE id = $1",
        [cur.room_id]
      );
      await client.query(
        "UPDATE kos_rooms SET status = 'terisi' WHERE id = $1",
        [nextRoomId]
      );
    }

    await client.query("COMMIT");
    return NextResponse.json({ ok: true, tenant: mapTenant(updated.rows[0]) });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
