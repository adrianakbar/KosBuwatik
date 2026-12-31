import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ role: null });
  }
  if (session.role === "admin") {
    return NextResponse.json({ role: "admin" });
  }
  return NextResponse.json({
    role: "tenant",
    tenantId: session.tenantId,
    roomId: session.roomId,
  });
}
