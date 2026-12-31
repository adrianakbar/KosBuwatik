import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ensureDb } from "@/lib/db";
import { mapRoom } from "@/lib/kos-repo";
import type { RoomType } from "@/lib/kos-types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    code?: string;
    floor?: number;
    type?: RoomType;
    price?: number;
    notes?: string;
  };
  const code = String(body.code ?? "").trim().toUpperCase();
  if (!code) {
    return NextResponse.json(
      { error: "Kode kamar wajib diisi." },
      { status: 400 }
    );
  }
  const type: RoomType = body.type === "Premium" ? "Premium" : "Standar";
  const floor = Math.max(1, Number(body.floor ?? 1));
  const price = Math.max(0, Number(body.price ?? (type === "Premium" ? 850000 : 500000)));
  const notes = String(body.notes ?? "").trim();
  const features =
    type === "Premium"
      ? ["AC", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"]
      : ["Kipas Angin", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"];

  const pool = await ensureDb();
  const res = await pool.query(
    `INSERT INTO kos_rooms (id, code, floor, type, price, status, features, notes)
     VALUES ($1,$1,$2,$3,$4,'kosong',$5::jsonb,$6)
     ON CONFLICT (id) DO NOTHING
     RETURNING *`,
    [code, floor, type, price, JSON.stringify(features), notes]
  );

  if (!res.rows[0]) {
    return NextResponse.json(
      { error: `Kamar ${code} sudah ada.` },
      { status: 409 }
    );
  }

  return NextResponse.json({ ok: true, room: mapRoom(res.rows[0]) });
}
