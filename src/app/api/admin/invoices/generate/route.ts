import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureDb } from "@/lib/db";
import { createId } from "@/lib/kos-format";
import { makeDueDate } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = (await req.json()) as { period?: string };
  const period = String(body.period ?? "").trim();
  if (!/^\d{4}-\d{2}$/.test(period)) {
    return NextResponse.json(
      { error: "Format periode harus YYYY-MM." },
      { status: 400 }
    );
  }

  const pool = await ensureDb();
  const sRes = await pool.query("SELECT due_day FROM kos_settings WHERE id = 1");
  const dueDay = Number(sRes.rows[0]?.due_day ?? 10);
  const compact = period.replace("-", "");

  const tenantsRes = await pool.query(
    `SELECT t.id AS tenant_id, t.room_id, r.code, r.price
     FROM kos_tenants t
     JOIN kos_rooms r ON r.id = t.room_id
     WHERE t.active = TRUE`
  );

  let created = 0;
  for (const row of tenantsRes.rows) {
    const exists = await pool.query(
      "SELECT 1 FROM kos_invoices WHERE tenant_id = $1 AND period = $2 LIMIT 1",
      [row.tenant_id, period]
    );
    if ((exists.rowCount ?? 0) > 0) continue;

    await pool.query(
      `INSERT INTO kos_invoices (
        id, invoice_no, tenant_id, room_id, period, amount, extra_fee, extra_note, due_date, status
      ) VALUES ($1,$2,$3,$4,$5,$6,0,'',$7,'belum_bayar')`,
      [
        createId("inv"),
        `KB-${compact}-${row.code}`,
        row.tenant_id,
        row.room_id,
        period,
        Number(row.price),
        makeDueDate(period, dueDay),
      ]
    );
    created++;
  }

  return NextResponse.json({ ok: true, created });
}
