import { Pool } from "pg";
import { INITIAL_DB } from "./kos-seed";
import { hashPin } from "./auth";

declare global {
  // eslint-disable-next-line no-var
  var __kbPgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __kbDbInitPromise: Promise<void> | undefined;
}

export function getPool(): Pool {
  if (!global.__kbPgPool) {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) {
      throw new Error(
        "DATABASE_URL belum diatur. Isi DATABASE_URL di .env.local atau environment server."
      );
    }
    const useSsl =
      process.env.DATABASE_SSL === "true" ||
      connectionString.includes("sslmode=require") ||
      connectionString.includes("neon.tech") ||
      connectionString.includes("supabase.co");

    global.__kbPgPool = new Pool({
      connectionString,
      max: 8,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 8_000,
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    });
  }
  return global.__kbPgPool;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS kos_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  address TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  bank_name TEXT NOT NULL,
  bank_account TEXT NOT NULL,
  bank_holder TEXT NOT NULL,
  qris_note TEXT NOT NULL,
  wifi_name TEXT NOT NULL,
  wifi_password TEXT NOT NULL,
  due_day INTEGER NOT NULL DEFAULT 10,
  standar_price INTEGER NOT NULL DEFAULT 500000,
  premium_price INTEGER NOT NULL DEFAULT 850000,
  admin_pin_hash TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kos_rooms (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  floor INTEGER NOT NULL DEFAULT 1,
  type TEXT NOT NULL CHECK (type IN ('Standar', 'Premium')),
  price INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('terisi', 'kosong', 'perbaikan')),
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS kos_tenants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  occupation TEXT NOT NULL DEFAULT 'Penghuni',
  emergency_contact TEXT NOT NULL DEFAULT '',
  room_id TEXT REFERENCES kos_rooms(id) ON DELETE SET NULL,
  pin_hash TEXT NOT NULL,
  check_in_date TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  avatar TEXT
);

CREATE TABLE IF NOT EXISTS kos_invoices (
  id TEXT PRIMARY KEY,
  invoice_no TEXT NOT NULL,
  tenant_id TEXT NOT NULL REFERENCES kos_tenants(id) ON DELETE CASCADE,
  room_id TEXT NOT NULL,
  period TEXT NOT NULL,
  amount INTEGER NOT NULL,
  extra_fee INTEGER NOT NULL DEFAULT 0,
  extra_note TEXT NOT NULL DEFAULT '',
  due_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('belum_bayar', 'menunggu_verifikasi', 'lunas', 'ditolak')),
  payment_method TEXT,
  paid_at TEXT,
  proof_image TEXT,
  proof_note TEXT,
  verified_at TEXT,
  rejection_reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_kos_invoices_period ON kos_invoices(period);
CREATE INDEX IF NOT EXISTS idx_kos_invoices_tenant ON kos_invoices(tenant_id);

CREATE TABLE IF NOT EXISTS kos_expenses (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  period TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_kos_expenses_period ON kos_expenses(period);

CREATE TABLE IF NOT EXISTS kos_complaints (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES kos_tenants(id) ON DELETE CASCADE,
  room_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('baru', 'diproses', 'selesai')),
  created_at TEXT NOT NULL,
  manager_note TEXT
);
`;

export async function seedDatabase(pool: Pool, forceReset = false) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    if (!forceReset) {
      const existing = await client.query(
        "SELECT id FROM kos_settings WHERE id = 1"
      );
      if ((existing.rowCount ?? 0) > 0) {
        await client.query("COMMIT");
        return;
      }
    } else {
      await client.query(
        "TRUNCATE kos_complaints, kos_invoices, kos_expenses, kos_tenants, kos_rooms, kos_settings"
      );
    }

    const s = INITIAL_DB.settings;
    await client.query(
      `INSERT INTO kos_settings (
        id, name, tagline, address, whatsapp,
        bank_name, bank_account, bank_holder, qris_note,
        wifi_name, wifi_password, due_day, standar_price, premium_price, admin_pin_hash
      ) VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [
        s.name,
        s.tagline,
        s.address,
        s.whatsapp,
        s.bankName,
        s.bankAccount,
        s.bankHolder,
        s.qrisNote,
        s.wifiName,
        s.wifiPassword,
        s.dueDay,
        s.standarPrice,
        s.premiumPrice,
        hashPin(s.adminPin),
      ]
    );

    for (const r of INITIAL_DB.rooms) {
      await client.query(
        `INSERT INTO kos_rooms (id, code, floor, type, price, status, features, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8)`,
        [
          r.id,
          r.code,
          r.floor,
          r.type,
          r.price,
          r.status,
          JSON.stringify(r.features),
          r.notes,
        ]
      );
    }

    for (const t of INITIAL_DB.tenants) {
      await client.query(
        `INSERT INTO kos_tenants (id, name, phone, occupation, emergency_contact, room_id, pin_hash, check_in_date, active, avatar)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          t.id,
          t.name,
          t.phone,
          t.occupation,
          t.emergencyContact,
          t.roomId,
          hashPin(t.pin),
          t.checkInDate,
          t.active,
          t.avatar ?? null,
        ]
      );
    }

    for (const inv of INITIAL_DB.invoices) {
      await client.query(
        `INSERT INTO kos_invoices (
          id, invoice_no, tenant_id, room_id, period, amount, extra_fee, extra_note,
          due_date, status, payment_method, paid_at, proof_image, proof_note, verified_at, rejection_reason
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
        [
          inv.id,
          inv.invoiceNo,
          inv.tenantId,
          inv.roomId,
          inv.period,
          inv.amount,
          inv.extraFee,
          inv.extraNote,
          inv.dueDate,
          inv.status,
          inv.paymentMethod ?? null,
          inv.paidAt ?? null,
          inv.proofImage ?? null,
          inv.proofNote ?? null,
          inv.verifiedAt ?? null,
          inv.rejectionReason ?? null,
        ]
      );
    }

    for (const e of INITIAL_DB.expenses) {
      await client.query(
        `INSERT INTO kos_expenses (id, date, period, category, description, amount)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [e.id, e.date, e.period, e.category, e.description, e.amount]
      );
    }

    for (const c of INITIAL_DB.complaints) {
      await client.query(
        `INSERT INTO kos_complaints (id, tenant_id, room_id, title, description, category, status, created_at, manager_note)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          c.id,
          c.tenantId,
          c.roomId,
          c.title,
          c.description,
          c.category,
          c.status,
          c.createdAt,
          c.managerNote ?? null,
        ]
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function ensureDb(): Promise<Pool> {
  const pool = getPool();
  if (!global.__kbDbInitPromise) {
    global.__kbDbInitPromise = (async () => {
      await pool.query(SCHEMA_SQL);
      await seedDatabase(pool, false);
    })().catch((err) => {
      global.__kbDbInitPromise = undefined;
      throw err;
    });
  }
  await global.__kbDbInitPromise;
  return pool;
}
