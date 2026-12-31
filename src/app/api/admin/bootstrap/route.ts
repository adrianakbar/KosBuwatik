import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { getFullDatabaseForAdmin } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const db = await getFullDatabaseForAdmin();
  return NextResponse.json(db);
}
