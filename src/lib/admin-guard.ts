import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "./auth";

export function requireAdmin(req: NextRequest): NextResponse | null {
  const session = getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan login sebagai pengelola." },
      { status: 401 }
    );
  }
  return null;
}
