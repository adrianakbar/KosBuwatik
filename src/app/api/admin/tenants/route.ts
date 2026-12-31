import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { hashPin } from "@/lib/auth";
import { ensureDb } from "@/lib/db";
import { createId } from "@/lib/kos-format";
import { makeDueDate, mapTenant } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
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
    createInitialInvoice?: boolean;
    initialPeriod?: string;
  };

  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const roomId = String(body.roomId ?? "").trim();
  if (!name || !phone || !roomId) {
    return NextResponse.json(
      { error: "Nama, WhatsApp, dan kamar wajib diisi." },
      { status: 400 }
    );
  }

  const pool = await ensureDb();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const roomRes = await client.query(
      "SELECT * FROM kos_rooms WHERE id = $1 LIMIT 1",
      [roomId]
    );
    const room = roomRes.rows[0];
    if (!room) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { error: "Kamar tidak ditemukan." },
        { status: 404 }
      );
    }

    const id = createId("t");
    const pin = String(body.pin ?? "1234").trim() || "1234";
    const checkInDate =
      String(body.checkInDate ?? "").trim() ||
      new Date().toISOString().slice(0, 10);

    const tRes = await client.query(
      `INSERT INTO kos_tenants (id, name, phone, occupation, emergency_contact, room_id, pin_hash, check_in_date, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE)
       RETURNING *`,
      [
        id,
        name,
        phone,
        String(body.occupation ?? "Penghuni").trim() || "Penghuni",
        String(body.emergencyContact ?? "").trim(),
        roomId,
        hashPin(pin),
        checkInDate,
      ]
    );

    await client.query(
      "UPDATE kos_rooms SET status = 'terisi' WHERE id = $1",
      [roomId]
    );

    if (body.createInitialInvoice && body.initialPeriod) {
      const sRes = await client.query(
        "SELECT due_day FROM kos_settings WHERE id = 1"
      );
      const dueDay = Number(sRes.rows[0]?.due_day ?? 10);
      const period = String(body.initialPeriod);
      const compact = period.replace("-", "");
      await client.query(
        `INSERT INTO kos_invoices (
          id, invoice_no, tenant_id, room_id, period, amount, extra_fee, extra_note, due_date, status
        ) VALUES ($1,$2,$3,$4,$5,$6,0,'',$7,'belum_bayar')`,
        [
          createId("inv"),
          `KB-${compact}-${room.code}`,
          id,
          roomId,
          period,
          Number(room.price),
          makeDueDate(period, dueDay),
        ]
      );
    }

    await client.query("COMMIT");
    return NextResponse.json({ ok: true, tenant: mapTenant(tRes.rows[0]) });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
