import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureDb } from "@/lib/db";
import { mapInvoice } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    extraFee?: number;
    extraNote?: string;
  };
  const pool = await ensureDb();
  const res = await pool.query(
    `UPDATE kos_invoices SET extra_fee = $2, extra_note = $3 WHERE id = $1 RETURNING *`,
    [
      context.params.id,
      Math.max(0, Number(body.extraFee ?? 0)),
      String(body.extraNote ?? "").trim(),
    ]
  );
  if (!res.rows[0]) {
    return NextResponse.json(
      { error: "Tagihan tidak ditemukan." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, invoice: mapInvoice(res.rows[0]) });
}

export async function DELETE(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const pool = await ensureDb();
  await pool.query("DELETE FROM kos_invoices WHERE id = $1", [
    context.params.id,
  ]);
  return NextResponse.json({ ok: true });
}
