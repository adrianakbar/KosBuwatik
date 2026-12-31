import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { fetchGowaDevices, getGowaConfig, getGowaHeaders } from "@/lib/gowa";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan login sebagai pengelola." },
      { status: 401 }
    );
  }

  const cfg = getGowaConfig();

  if (!cfg.url) {
    return NextResponse.json({
      configured: false,
      reachable: false,
      version: null,
      dashboardUrl: cfg.dashboardUrl,
      devices: [],
      readyDevice: null,
      error:
        "GOWA_URL belum diatur. Isi GOWA_URL dan GOWA_BASIC_AUTH di .env.local.",
    });
  }

  let version: string | null = null;
  try {
    const infoRes = await fetch(`${cfg.url}/app/info`, {
      method: "GET",
      headers: getGowaHeaders(cfg),
      cache: "no-store",
      signal: AbortSignal.timeout(4500),
    });
    if (infoRes.status === 401) {
      return NextResponse.json({
        configured: true,
        reachable: true,
        version: null,
        dashboardUrl: cfg.dashboardUrl,
        devices: [],
        readyDevice: null,
        error: "Basic Auth ditolak oleh GOWA (periksa GOWA_BASIC_AUTH).",
      });
    }
    if (infoRes.ok) {
      const infoJson = (await infoRes.json()) as {
        results?: { version?: string };
      };
      version = infoJson?.results?.version ?? null;
    }
  } catch {
    return NextResponse.json({
      configured: true,
      reachable: false,
      version: null,
      dashboardUrl: cfg.dashboardUrl,
      devices: [],
      readyDevice: null,
      error: `Server GOWA tidak merespons di ${cfg.url}. Jalankan scripts/start-gowa.sh atau Docker Compose.`,
    });
  }

  const devResult = await fetchGowaDevices(cfg);
  const readyDevice =
    devResult.devices.find((d) =>
      cfg.deviceId ? d.id === cfg.deviceId : d.state === "logged_in"
    ) ??
    devResult.devices.find(
      (d) => d.state === "logged_in" || d.state === "connected"
    ) ??
    null;

  return NextResponse.json({
    configured: true,
    reachable: true,
    version,
    dashboardUrl: cfg.dashboardUrl,
    devices: devResult.devices,
    readyDevice,
    error: devResult.ok ? null : devResult.error ?? null,
  });
}
