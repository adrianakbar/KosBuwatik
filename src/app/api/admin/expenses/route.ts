import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureDb } from "@/lib/db";
import { createId } from "@/lib/kos-format";
import { mapExpense } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    date?: string;
    category?: string;
    description?: string;
    amount?: number;
  };
  const date = String(body.date ?? "").trim();
  const description = String(body.description ?? "").trim();
  const amount = Math.max(0, Number(body.amount ?? 0));
  if (!date || !description || amount <= 0) {
    return NextResponse.json(
      { error: "Tanggal, keterangan, dan nominal wajib diisi." },
      { status: 400 }
    );
  }
  const period = date.slice(0, 7);
  const category = String(body.category ?? "Lainnya");
  const pool = await ensureDb();
  const res = await pool.query(
    `INSERT INTO kos_expenses (id, date, period, category, description, amount)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [createId("exp"), date, period, category, description, amount]
  );
  return NextResponse.json({ ok: true, expense: mapExpense(res.rows[0]) });
}
