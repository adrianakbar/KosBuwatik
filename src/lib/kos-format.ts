import type { Invoice, InvoiceStatus, ComplaintStatus } from "./kos-types";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRupiahCompact(amount: number): string {
  if (amount >= 1_000_000) {
    const jt = amount / 1_000_000;
    return `Rp${jt % 1 === 0 ? jt.toFixed(0) : jt.toFixed(1).replace(".", ",")} jt`;
  }
  if (amount >= 1_000) {
    return `Rp${Math.round(amount / 1_000)} rb`;
  }
  return formatRupiah(amount);
}

export function formatPeriodLabel(period: string, short = false): string {
  const [y, m] = period.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return period;
  const label = short ? SHORT_MONTHS[m - 1] : MONTH_NAMES[m - 1];
  return `${label} ${y}`;
}

export function formatDateID(dateStr?: string): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function getInvoiceTotal(inv: Pick<Invoice, "amount" | "extraFee">): number {
  return inv.amount + (inv.extraFee || 0);
}

export function getCurrentPeriod(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function isInvoiceOverdue(inv: Invoice): boolean {
  if (inv.status === "lunas" || inv.status === "menunggu_verifikasi") {
    return false;
  }
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  return inv.dueDate < todayStr;
}

export function normalizePhoneWA(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}

export function buildWhatsAppLink(phone: string, message: string): string {
  return `https://wa.me/${normalizePhoneWA(phone)}?text=${encodeURIComponent(message)}`;
}

export function buildReminderMessage(opts: {
  kosName: string;
  tenantName: string;
  roomCode: string;
  period: string;
  total: number;
  dueDate: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
}): string {
  return [
    `Halo ${opts.tenantName},`,
    ``,
    `Pengingat tagihan ${opts.kosName} untuk Kamar ${opts.roomCode} periode ${formatPeriodLabel(opts.period)}:`,
    `Total: ${formatRupiah(opts.total)}`,
    `Jatuh tempo: ${formatDateID(opts.dueDate)}`,
    ``,
    `Pembayaran via ${opts.bankName} ${opts.bankAccount} a.n. ${opts.bankHolder}.`,
    `Jika sudah transfer, silakan balas pesan ini dengan bukti transfer. Terima kasih!`,
  ].join("\n");
}

export function buildReceiptMessage(opts: {
  kosName: string;
  tenantName: string;
  roomCode: string;
  invoiceNo: string;
  period: string;
  total: number;
  paymentMethod?: string;
}): string {
  return [
    `Halo ${opts.tenantName},`,
    ``,
    `Pembayaran ${opts.kosName} Anda telah *DIVERIFIKASI & LUNAS*.`,
    `No. Tagihan: ${opts.invoiceNo}`,
    `Kamar: ${opts.roomCode}`,
    `Periode: ${formatPeriodLabel(opts.period)}`,
    `Total: ${formatRupiah(opts.total)}`,
    opts.paymentMethod ? `Metode: ${opts.paymentMethod.toUpperCase()}` : "",
    ``,
    `Terima kasih telah membayar tepat waktu!`,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");
}

export const INVOICE_STATUS_META: Record<
  InvoiceStatus,
  { label: string; className: string; dotColor: string }
> = {
  lunas: {
    label: "Lunas",
    className: "bg-sage-soft text-sage border-sage/20",
    dotColor: "bg-sage",
  },
  menunggu_verifikasi: {
    label: "Menunggu Verifikasi",
    className: "bg-amber-soft text-amber-badge border-amber-badge/20",
    dotColor: "bg-gold",
  },
  belum_bayar: {
    label: "Belum Bayar",
    className: "bg-danger-soft text-danger border-danger/20",
    dotColor: "bg-danger",
  },
  ditolak: {
    label: "Bukti Ditolak",
    className: "bg-danger-soft text-danger border-danger/25",
    dotColor: "bg-danger",
  },
};

export const COMPLAINT_STATUS_META: Record<
  ComplaintStatus,
  { label: string; className: string }
> = {
  baru: {
    label: "Baru",
    className: "bg-danger-soft text-danger border-danger/20",
  },
  diproses: {
    label: "Diproses",
    className: "bg-amber-soft text-amber-badge border-amber-badge/20",
  },
  selesai: {
    label: "Selesai",
    className: "bg-sage-soft text-sage border-sage/20",
  },
};

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function compressImageToDataUrl(
  file: File,
  maxWidth = 900,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid."));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function exportRowsToCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
