import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { hashPin } from "@/lib/auth";
import { ensureDb } from "@/lib/db";
import { mapSettings } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = (await req.json()) as Record<string, unknown>;
  const pool = await ensureDb();

  const curRes = await pool.query("SELECT * FROM kos_settings WHERE id = 1");
  const cur = curRes.rows[0];

  const name = String(body.name ?? cur.name).trim();
  const tagline = String(body.tagline ?? cur.tagline).trim();
  const address = String(body.address ?? cur.address).trim();
  const whatsapp = String(body.whatsapp ?? cur.whatsapp).trim();
  const bankName = String(body.bankName ?? cur.bank_name).trim();
  const bankAccount = String(body.bankAccount ?? cur.bank_account).trim();
  const bankHolder = String(body.bankHolder ?? cur.bank_holder).trim();
  const qrisNote = String(body.qrisNote ?? cur.qris_note).trim();
  const wifiName = String(body.wifiName ?? cur.wifi_name).trim();
  const wifiPassword = String(body.wifiPassword ?? cur.wifi_password).trim();
  const dueDay = Math.max(1, Math.min(28, Number(body.dueDay ?? cur.due_day)));
  const standarPrice = Math.max(0, Number(body.standarPrice ?? cur.standar_price));
  const premiumPrice = Math.max(0, Number(body.premiumPrice ?? cur.premium_price));
  const newPin = String(body.adminPin ?? "").trim();
  const pinHash = newPin ? hashPin(newPin) : String(cur.admin_pin_hash);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query(
      `UPDATE kos_settings SET
        name=$1, tagline=$2, address=$3, whatsapp=$4,
        bank_name=$5, bank_account=$6, bank_holder=$7, qris_note=$8,
        wifi_name=$9, wifi_password=$10, due_day=$11,
        standar_price=$12, premium_price=$13, admin_pin_hash=$14,
        updated_at=NOW()
       WHERE id=1
       RETURNING *`,
      [
        name,
        tagline,
        address,
        whatsapp,
        bankName,
        bankAccount,
        bankHolder,
        qrisNote,
        wifiName,
        wifiPassword,
        dueDay,
        standarPrice,
        premiumPrice,
        pinHash,
      ]
    );

    if (body.standarPrice !== undefined) {
      await client.query(
        "UPDATE kos_rooms SET price = $1 WHERE type = 'Standar'",
        [standarPrice]
      );
    }
    if (body.premiumPrice !== undefined) {
      await client.query(
        "UPDATE kos_rooms SET price = $1 WHERE type = 'Premium'",
        [premiumPrice]
      );
    }

    await client.query("COMMIT");
    return NextResponse.json({
      ok: true,
      settings: mapSettings(updated.rows[0]),
    });
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
