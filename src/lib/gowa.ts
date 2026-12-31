export interface GowaDevice {
  id: string;
  phone_number?: string;
  display_name?: string;
  state?: "disconnected" | "connecting" | "connected" | "logged_in" | string;
  jid?: string;
}

export interface GowaConfig {
  url: string;
  basicAuth: string;
  deviceId: string;
  dashboardUrl: string;
}

export function getGowaConfig(): GowaConfig {
  const url = (process.env.GOWA_URL ?? "").trim().replace(/\/+$/, "");
  const basicAuth = (process.env.GOWA_BASIC_AUTH ?? "").trim();
  const deviceId = (process.env.GOWA_DEVICE_ID ?? "").trim();
  const dashboardUrl = (
    process.env.NEXT_PUBLIC_GOWA_DASHBOARD_URL ??
    url ??
    "http://127.0.0.1:3001"
  )
    .trim()
    .replace(/\/+$/, "");

  return { url, basicAuth, deviceId, dashboardUrl };
}

export function getGowaHeaders(
  cfg: GowaConfig,
  deviceIdOverride?: string
): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (cfg.basicAuth) {
    headers.Authorization = `Basic ${Buffer.from(cfg.basicAuth).toString("base64")}`;
  }
  const dev = (deviceIdOverride ?? cfg.deviceId).trim();
  if (dev) {
    headers["X-Device-Id"] = dev;
  }
  return headers;
}

export async function fetchGowaDevices(cfg: GowaConfig): Promise<{
  ok: boolean;
  devices: GowaDevice[];
  status: number;
  error?: string;
}> {
  try {
    const res = await fetch(`${cfg.url}/devices`, {
      method: "GET",
      headers: getGowaHeaders(cfg),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    const text = await res.text();
    let json: {
      message?: string;
      results?: { data?: GowaDevice[] } | GowaDevice[];
    } | null = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }

    if (!res.ok) {
      return {
        ok: false,
        devices: [],
        status: res.status,
        error:
          res.status === 401
            ? "Autentikasi Basic Auth GOWA ditolak (cek GOWA_BASIC_AUTH)."
            : json?.message ?? `GOWA merespons HTTP ${res.status}`,
      };
    }

    const raw = json?.results;
    const devices = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.data)
      ? raw.data
      : [];

    return { ok: true, devices, status: res.status };
  } catch (err) {
    return {
      ok: false,
      devices: [],
      status: 0,
      error:
        err instanceof Error
          ? err.message
          : "Tidak dapat menghubungi server GOWA.",
    };
  }
}

export function normalizeWaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}
