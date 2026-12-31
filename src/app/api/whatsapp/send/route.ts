import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import {
  fetchGowaDevices,
  getGowaConfig,
  getGowaHeaders,
  normalizeWaPhone,
} from "@/lib/gowa";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      {
        ok: false,
        error: "Akses ditolak. Endpoint ini hanya untuk pengelola yang sudah login.",
      },
      { status: 401 }
    );
  }

  const cfg = getGowaConfig();

  if (!cfg.url) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "GOWA belum dikonfigurasi. Atur GOWA_URL dan GOWA_BASIC_AUTH di environment server.",
      },
      { status: 503 }
    );
  }

  let body: { phone?: string; message?: string; deviceId?: string };
  try {
    body = (await req.json()) as {
      phone?: string;
      message?: string;
      deviceId?: string;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const rawPhone = (body.phone ?? "").trim();
  const message = (body.message ?? "").trim();

  if (!rawPhone || !message) {
    return NextResponse.json(
      { ok: false, error: "Nomor WhatsApp dan isi pesan wajib diisi." },
      { status: 400 }
    );
  }

  const phone = normalizeWaPhone(rawPhone);
  if (phone.length < 9 || phone.length > 16) {
    return NextResponse.json(
      { ok: false, error: "Format nomor WhatsApp tidak valid." },
      { status: 400 }
    );
  }

  // Resolve device ID automatically when multi-device slots exist
  let deviceId = (body.deviceId ?? cfg.deviceId).trim();
  if (!deviceId) {
    const devCheck = await fetchGowaDevices(cfg);
    if (devCheck.ok) {
      const ready =
        devCheck.devices.find((d) => d.state === "logged_in") ??
        devCheck.devices.find((d) => d.state === "connected") ??
        devCheck.devices[0];
      if (!ready) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Belum ada perangkat WhatsApp yang di-pair. Buka dashboard GOWA untuk scan QR terlebih dahulu.",
          },
          { status: 422 }
        );
      }
      if (ready.state !== "logged_in" && ready.state !== "connected") {
        return NextResponse.json(
          {
            ok: false,
            error: `Perangkat WhatsApp (${ready.id}) belum terhubung (status: ${ready.state}). Scan ulang QR di dashboard GOWA.`,
          },
          { status: 422 }
        );
      }
      deviceId = ready.id;
    }
  }

  try {
    const res = await fetch(`${cfg.url}/send/message`, {
      method: "POST",
      headers: getGowaHeaders(cfg, deviceId),
      body: JSON.stringify({ phone, message }),
      signal: AbortSignal.timeout(12000),
    });

    const rawText = await res.text();
    let json: { code?: string; message?: string; results?: unknown } | null =
      null;
    try {
      json = JSON.parse(rawText);
    } catch {
      json = null;
    }

    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          error:
            json?.message ??
            `Gagal mengirim via GOWA (HTTP ${res.status}). Pastikan perangkat WhatsApp aktif.`,
        },
        { status: res.status >= 400 && res.status < 600 ? res.status : 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      deviceId,
      phone,
      results: json?.results ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? `Gagal menghubungi GOWA: ${err.message}`
            : "Server GOWA tidak dapat dihubungi.",
      },
      { status: 502 }
    );
  }
}
