import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureDb } from "@/lib/db";
import { mapInvoice } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    action?: "verify" | "reject" | "mark_paid";
    reason?: string;
    paymentMethod?: string;
  };
  const pool = await ensureDb();
  const now = new Date().toISOString();

  if (body.action === "verify") {
    const res = await pool.query(
      `UPDATE kos_invoices
       SET status = 'lunas', verified_at = $2, rejection_reason = NULL
       WHERE id = $1 RETURNING *`,
      [context.params.id, now]
    );
    if (!res.rows[0]) {
      return NextResponse.json({ error: "Tagihan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, invoice: mapInvoice(res.rows[0]) });
  }

  if (body.action === "reject") {
    const reason =
      String(body.reason ?? "").trim() ||
      "Bukti transfer kurang jelas atau nominal tidak sesuai.";
    const res = await pool.query(
      `UPDATE kos_invoices
       SET status = 'ditolak', rejection_reason = $2
       WHERE id = $1 RETURNING *`,
      [context.params.id, reason]
    );
    if (!res.rows[0]) {
      return NextResponse.json({ error: "Tagihan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, invoice: mapInvoice(res.rows[0]) });
  }

  if (body.action === "mark_paid") {
    const method =
      body.paymentMethod === "transfer" ||
      body.paymentMethod === "qris" ||
      body.paymentMethod === "tunai"
        ? body.paymentMethod
        : "tunai";
    const res = await pool.query(
      `UPDATE kos_invoices
       SET status = 'lunas',
           payment_method = $2,
           paid_at = COALESCE(paid_at, $3),
           verified_at = $3,
           rejection_reason = NULL
       WHERE id = $1 RETURNING *`,
      [context.params.id, method, now]
    );
    if (!res.rows[0]) {
      return NextResponse.json({ error: "Tagihan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, invoice: mapInvoice(res.rows[0]) });
  }

  return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
}
