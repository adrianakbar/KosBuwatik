import { NextRequest, NextResponse } from "next/server";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionToken,
  getClientIp,
  recordFailedLogin,
  setSessionCookie,
  verifyPin,
} from "@/lib/auth";
import { ensureDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rlKey = `admin:${ip}`;
  const rl = checkLoginRateLimit(rlKey);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${rl.retryAfterSec} detik.`,
      },
      { status: 429 }
    );
  }

  let body: { pin?: string };
  try {
    body = (await req.json()) as { pin?: string };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload tidak valid." },
      { status: 400 }
    );
  }

  const pin = String(body.pin ?? "").trim();
  if (!pin) {
    return NextResponse.json(
      { ok: false, error: "PIN pengelola wajib diisi." },
      { status: 400 }
    );
  }

  const pool = await ensureDb();
  const res = await pool.query(
    "SELECT admin_pin_hash FROM kos_settings WHERE id = 1"
  );
  const hash = res.rows[0]?.admin_pin_hash as string | undefined;
  if (!hash || !verifyPin(pin, hash)) {
    recordFailedLogin(rlKey);
    return NextResponse.json(
      { ok: false, error: "PIN pengelola salah." },
      { status: 401 }
    );
  }

  clearFailedLogins(rlKey);
  const token = createSessionToken({ role: "admin" });
  const response = NextResponse.json({ ok: true, role: "admin" });
  setSessionCookie(response, token, req);
  return response;
}
