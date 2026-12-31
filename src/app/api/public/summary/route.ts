import { NextResponse } from "next/server";
import { getPublicSummary } from "@/lib/kos-repo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const summary = await getPublicSummary();
    return NextResponse.json(summary);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memuat ringkasan Kos Buwatik.",
      },
      { status: 500 }
    );
  }
}
