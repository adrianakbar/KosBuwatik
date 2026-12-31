import { ensureDb } from "./db";
import type {
  Complaint,
  Expense,
  Invoice,
  KosDatabase,
  KosSettings,
  Room,
  Tenant,
} from "./kos-types";

/* ── Row mappers (strip secret hashes from every API response!) ── */

export function mapSettings(row: Record<string, unknown>): KosSettings {
  return {
    name: String(row.name),
    tagline: String(row.tagline),
    address: String(row.address),
    whatsapp: String(row.whatsapp),
    bankName: String(row.bank_name),
    bankAccount: String(row.bank_account),
    bankHolder: String(row.bank_holder),
    qrisNote: String(row.qris_note),
    wifiName: String(row.wifi_name),
    wifiPassword: String(row.wifi_password),
    dueDay: Number(row.due_day),
    standarPrice: Number(row.standar_price),
    premiumPrice: Number(row.premium_price),
    adminPin: "", // Never expose PIN/hash back to browser
  };
}

export function mapRoom(row: Record<string, unknown>): Room {
  return {
    id: String(row.id),
    code: String(row.code),
    floor: Number(row.floor),
    type: row.type as Room["type"],
    price: Number(row.price),
    status: row.status as Room["status"],
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    notes: String(row.notes ?? ""),
  };
}

export function mapTenant(row: Record<string, unknown>): Tenant {
  return {
    id: String(row.id),
    name: String(row.name),
    phone: String(row.phone),
    occupation: String(row.occupation),
    emergencyContact: String(row.emergency_contact ?? ""),
    roomId: String(row.room_id ?? ""),
    pin: "", // Never expose PIN/hash back to browser
    checkInDate: String(row.check_in_date),
    active: Boolean(row.active),
    avatar: row.avatar ? String(row.avatar) : undefined,
  };
}

export function mapInvoice(row: Record<string, unknown>): Invoice {
  return {
    id: String(row.id),
    invoiceNo: String(row.invoice_no),
    tenantId: String(row.tenant_id),
    roomId: String(row.room_id),
    period: String(row.period),
    amount: Number(row.amount),
    extraFee: Number(row.extra_fee ?? 0),
    extraNote: String(row.extra_note ?? ""),
    dueDate: String(row.due_date),
    status: row.status as Invoice["status"],
    paymentMethod: row.payment_method
      ? (row.payment_method as Invoice["paymentMethod"])
      : undefined,
    paidAt: row.paid_at ? String(row.paid_at) : undefined,
    proofImage: row.proof_image ? String(row.proof_image) : undefined,
    proofNote: row.proof_note ? String(row.proof_note) : undefined,
    verifiedAt: row.verified_at ? String(row.verified_at) : undefined,
    rejectionReason: row.rejection_reason
      ? String(row.rejection_reason)
      : undefined,
  };
}

export function mapExpense(row: Record<string, unknown>): Expense {
  return {
    id: String(row.id),
    date: String(row.date),
    period: String(row.period),
    category: row.category as Expense["category"],
    description: String(row.description),
    amount: Number(row.amount),
  };
}

export function mapComplaint(row: Record<string, unknown>): Complaint {
  return {
    id: String(row.id),
    tenantId: String(row.tenant_id),
    roomId: String(row.room_id),
    title: String(row.title),
    description: String(row.description),
    category: row.category as Complaint["category"],
    status: row.status as Complaint["status"],
    createdAt: String(row.created_at),
    managerNote: row.manager_note ? String(row.manager_note) : undefined,
  };
}

export async function getFullDatabaseForAdmin(): Promise<KosDatabase> {
  const pool = await ensureDb();
  const [settingsRes, roomsRes, tenantsRes, invRes, expRes, cmpRes] =
    await Promise.all([
      pool.query("SELECT * FROM kos_settings WHERE id = 1"),
      pool.query("SELECT * FROM kos_rooms ORDER BY code ASC"),
      pool.query("SELECT * FROM kos_tenants ORDER BY room_id ASC, name ASC"),
      pool.query(
        "SELECT * FROM kos_invoices ORDER BY period DESC, room_id ASC"
      ),
      pool.query("SELECT * FROM kos_expenses ORDER BY date DESC"),
      pool.query("SELECT * FROM kos_complaints ORDER BY created_at DESC"),
    ]);

  return {
    version: 2,
    settings: mapSettings(settingsRes.rows[0]),
    rooms: roomsRes.rows.map(mapRoom),
    tenants: tenantsRes.rows.map(mapTenant),
    invoices: invRes.rows.map(mapInvoice),
    expenses: expRes.rows.map(mapExpense),
    complaints: cmpRes.rows.map(mapComplaint),
  };
}

export async function getPublicSummary() {
  const pool = await ensureDb();
  const [settingsRes, roomsRes, pendingRes] = await Promise.all([
    pool.query(
      "SELECT name, tagline, address, whatsapp, due_day, standar_price, premium_price FROM kos_settings WHERE id = 1"
    ),
    pool.query("SELECT type, status FROM kos_rooms"),
    pool.query(
      "SELECT COUNT(*)::int AS cnt FROM kos_invoices WHERE status = 'menunggu_verifikasi'"
    ),
  ]);

  const s = settingsRes.rows[0];
  const rooms = roomsRes.rows as { type: string; status: string }[];
  return {
    name: String(s.name),
    tagline: String(s.tagline),
    address: String(s.address),
    whatsapp: String(s.whatsapp),
    dueDay: Number(s.due_day),
    standarPrice: Number(s.standar_price),
    premiumPrice: Number(s.premium_price),
    totalRooms: rooms.length,
    occupiedRooms: rooms.filter((r) => r.status === "terisi").length,
    vacantStandar: rooms.filter(
      (r) => r.type === "Standar" && r.status === "kosong"
    ).length,
    vacantPremium: rooms.filter(
      (r) => r.type === "Premium" && r.status === "kosong"
    ).length,
    pendingCount: Number(pendingRes.rows[0]?.cnt ?? 0),
  };
}

export function makeDueDate(period: string, dueDay: number): string {
  const safeDay = Math.max(1, Math.min(28, dueDay));
  return `${period}-${String(safeDay).padStart(2, "0")}`;
}
