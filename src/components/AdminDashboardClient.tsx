"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BedDouble,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  Receipt,
  RefreshCcw,
  RotateCcw,
  Search,
  Send,
  Settings,
  Trash2,
  TrendingUp,
  UserMinus,
  UserPlus,
  Wallet,
  Wrench,
} from "lucide-react";
import CountUp from "@/components/reactbits/CountUp";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { PortalNavbar } from "@/components/PortalNavbar";
import {
  ComplaintBadge,
  InvoiceBadge,
  RoomStatusBadge,
} from "@/components/StatusBadge";
import {
  AddRoomModal,
  ExtraFeeModal,
  TenantModal,
  VerifyProofModal,
} from "@/components/admin/AdminModals";
import {
  buildReceiptMessage,
  buildReminderMessage,
  buildWhatsAppLink,
  exportRowsToCsv,
  formatDateID,
  formatPeriodLabel,
  formatRupiah,
  formatRupiahCompact,
  getCurrentPeriod,
  getInvoiceTotal,
  isInvoiceOverdue,
} from "@/lib/kos-format";
import { INITIAL_DB } from "@/lib/kos-seed";
import type {
  ComplaintStatus,
  ExpenseCategory,
  Invoice,
  InvoiceStatus,
  KosDatabase,
  KosSettings,
  PaymentMethod,
  Room,
  RoomStatus,
  RoomType,
  Tenant,
} from "@/lib/kos-types";

type AdminTab =
  | "ringkasan"
  | "kamar"
  | "tagihan"
  | "keuangan"
  | "keluhan"
  | "pengaturan";

const EMPTY_DB: KosDatabase = {
  ...INITIAL_DB,
  settings: { ...INITIAL_DB.settings, adminPin: "" },
  rooms: [],
  tenants: [],
  invoices: [],
  expenses: [],
  complaints: [],
};

export function AdminDashboardClient({
  allowDemoReset = false,
}: {
  allowDemoReset?: boolean;
}) {
  const [db, setDb] = useState<KosDatabase>(EMPTY_DB);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const refreshDb = useCallback(async () => {
    const res = await fetch("/api/admin/bootstrap", { cache: "no-store" });
    if (res.status === 401) {
      setAuthed(false);
      setDb(EMPTY_DB);
      return false;
    }
    if (!res.ok) return false;
    const data = (await res.json()) as KosDatabase;
    setDb(data);
    setAuthed(true);
    setDraft(data.settings);
    return true;
  }, []);

  useEffect(() => {
    void refreshDb().finally(() => setCheckingSession(false));
  }, [refreshDb]);

  const apiMutate = useCallback(
    async (
      url: string,
      method: "POST" | "PUT" | "PATCH" | "DELETE",
      body?: unknown
    ) => {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        created?: number;
      };
      if (!res.ok) {
        showToast(json.error ?? "Gagal menyimpan ke server.");
        return { ok: false, json };
      }
      await refreshDb();
      return { ok: true, json };
    },
    [refreshDb]
  );

  const updateSettings = (patch: Partial<KosSettings>) =>
    void apiMutate("/api/admin/settings", "PUT", patch);
  const addRoom = (input: {
    code: string;
    floor: number;
    type: RoomType;
    price: number;
    notes?: string;
  }) => void apiMutate("/api/admin/rooms", "POST", input);
  const updateRoom = (roomId: string, patch: Partial<Room>) =>
    void apiMutate(`/api/admin/rooms/${roomId}`, "PATCH", patch);
  const deleteRoom = (roomId: string) =>
    void apiMutate(`/api/admin/rooms/${roomId}`, "DELETE");
  const addTenant = (input: Record<string, unknown>) =>
    void apiMutate("/api/admin/tenants", "POST", input);
  const updateTenant = (tenantId: string, patch: Partial<Tenant>) =>
    void apiMutate(`/api/admin/tenants/${tenantId}`, "PATCH", patch);
  const checkOutTenant = (tenantId: string) =>
    void apiMutate(`/api/admin/tenants/${tenantId}/checkout`, "POST");
  const generateMonthlyInvoices = async (p: string) => {
    const res = await apiMutate("/api/admin/invoices/generate", "POST", {
      period: p,
    });
    return Number(res.json.created ?? 0);
  };
  const verifyInvoice = (invoiceId: string) =>
    apiMutate(`/api/admin/invoices/${invoiceId}/action`, "POST", {
      action: "verify",
    });
  const rejectInvoice = (invoiceId: string, reason: string) =>
    void apiMutate(`/api/admin/invoices/${invoiceId}/action`, "POST", {
      action: "reject",
      reason,
    });
  const markInvoicePaidManual = (
    invoiceId: string,
    paymentMethod: PaymentMethod
  ) =>
    void apiMutate(`/api/admin/invoices/${invoiceId}/action`, "POST", {
      action: "mark_paid",
      paymentMethod,
    });
  const updateInvoiceExtra = (
    invoiceId: string,
    extraFee: number,
    extraNote: string
  ) =>
    void apiMutate(`/api/admin/invoices/${invoiceId}`, "PATCH", {
      extraFee,
      extraNote,
    });
  const deleteInvoice = (invoiceId: string) =>
    void apiMutate(`/api/admin/invoices/${invoiceId}`, "DELETE");
  const addExpense = (input: {
    date: string;
    category: ExpenseCategory;
    description: string;
    amount: number;
  }) => void apiMutate("/api/admin/expenses", "POST", input);
  const deleteExpense = (expenseId: string) =>
    void apiMutate(`/api/admin/expenses/${expenseId}`, "DELETE");
  const updateComplaint = (
    complaintId: string,
    patch: { status?: ComplaintStatus; managerNote?: string }
  ) => void apiMutate(`/api/admin/complaints/${complaintId}`, "PATCH", patch);
  const exportJson = () => JSON.stringify(db, null, 2);
  const resetDemoData = async () => {
    const { ok } = await apiMutate("/api/admin/reset-demo", "POST");
    if (ok) showToast("Data demo telah direset.");
  };

  const [tab, setTab] = useState<AdminTab>("ringkasan");
  const [period, setPeriod] = useState<string>(() => {
    const cur = getCurrentPeriod();
    return cur;
  });
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [roomFloorFilter, setRoomFloorFilter] = useState<"all" | 1 | 2>("all");
  const [roomStatusFilter, setRoomStatusFilter] = useState<"all" | RoomStatus>(
    "all"
  );
  const [invStatusFilter, setInvStatusFilter] = useState<"all" | InvoiceStatus>(
    "all"
  );
  const [invSearch, setInvSearch] = useState("");
  const [cmpFilter, setCmpFilter] = useState<"all" | ComplaintStatus>("all");

  // Modals
  const [verifyTarget, setVerifyTarget] = useState<Invoice | null>(null);
  const [tenantModal, setTenantModal] = useState<{
    mode: "checkin" | "edit";
    room?: Room;
    tenant?: Tenant;
  } | null>(null);
  const [addRoomOpen, setAddRoomOpen] = useState(false);
  const [extraFeeTarget, setExtraFeeTarget] = useState<Invoice | null>(null);

  // Expense form
  const [expDate, setExpDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [expCat, setExpCat] = useState<ExpenseCategory>("Internet & WiFi");
  const [expDesc, setExpDesc] = useState("");
  const [expAmt, setExpAmt] = useState("");

  // Settings draft
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [draft, setDraft] = useState(db.settings);

  // GOWA WhatsApp Gateway state
  const [gowaStatus, setGowaStatus] = useState<{
    checked: boolean;
    loading: boolean;
    configured: boolean;
    reachable: boolean;
    version: string | null;
    dashboardUrl: string;
    devices: { id: string; phone_number?: string; display_name?: string; state?: string }[];
    readyDevice: { id: string; phone_number?: string; display_name?: string; state?: string } | null;
    error: string | null;
  }>({
    checked: false,
    loading: false,
    configured: false,
    reachable: false,
    version: null,
    dashboardUrl: "http://127.0.0.1:3001",
    devices: [],
    readyDevice: null,
    error: null,
  });
  const [sendingWaId, setSendingWaId] = useState<string | null>(null);
  const [bulkSending, setBulkSending] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<string | null>(null);

  const checkGowaStatus = async () => {
    setGowaStatus((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch("/api/whatsapp/status", { cache: "no-store" });
      const data = await res.json();
      setGowaStatus({
        checked: true,
        loading: false,
        configured: Boolean(data.configured),
        reachable: Boolean(data.reachable),
        version: data.version ?? null,
        dashboardUrl: data.dashboardUrl ?? "http://127.0.0.1:3001",
        devices: Array.isArray(data.devices) ? data.devices : [],
        readyDevice: data.readyDevice ?? null,
        error: data.error ?? null,
      });
    } catch {
      setGowaStatus((prev) => ({
        ...prev,
        checked: true,
        loading: false,
        reachable: false,
        error: "Gagal memeriksa status gateway GOWA.",
      }));
    }
  };

  const sendViaGowa = async (
    phone: string,
    message: string,
    key: string,
    silent = false
  ): Promise<boolean> => {
    setSendingWaId(key);
    try {
      const res = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, message }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        if (!silent) {
          showToast(data.error ?? "Gagal mengirim via GOWA.");
        }
        return false;
      }
      if (!silent) {
        showToast("Pesan WhatsApp terkirim via GOWA.");
      }
      return true;
    } catch {
      if (!silent) {
        showToast("Tidak dapat terhubung ke endpoint /api/whatsapp/send.");
      }
      return false;
    } finally {
      setSendingWaId(null);
    }
  };

  const handleSendReminderGowa = async (inv: Invoice) => {
    const t = tenantMap.get(inv.tenantId);
    if (!t) return;
    const msg = buildReminderMessage({
      kosName: db.settings.name,
      tenantName: t.name,
      roomCode: inv.roomId,
      period: inv.period,
      total: getInvoiceTotal(inv),
      dueDate: inv.dueDate,
      bankName: db.settings.bankName,
      bankAccount: db.settings.bankAccount,
      bankHolder: db.settings.bankHolder,
    });
    await sendViaGowa(t.phone, msg, inv.id);
  };

  const handleBulkRemindGowa = async () => {
    const targets = metrics.unpaidInvoices
      .map((inv) => ({ inv, tenant: tenantMap.get(inv.tenantId) }))
      .filter(
        (item): item is { inv: Invoice; tenant: Tenant } => Boolean(item.tenant)
      );
    if (targets.length === 0) return;
    if (
      !window.confirm(
        `Kirim pengingat WhatsApp otomatis via GOWA ke ${targets.length} penghuni belum lunas?\n\nPesan dikirim bertahap dengan jeda acak 5–12 detik agar lebih aman dari pembatasan WhatsApp.`
      )
    ) {
      return;
    }
    setBulkSending(true);
    let okCount = 0;
    let failCount = 0;
    for (let i = 0; i < targets.length; i++) {
      const { inv, tenant: t } = targets[i];
      setBulkProgress(`Mengirim ${i + 1}/${targets.length}...`);
      const msg = buildReminderMessage({
        kosName: db.settings.name,
        tenantName: t.name,
        roomCode: inv.roomId,
        period: inv.period,
        total: getInvoiceTotal(inv),
        dueDate: inv.dueDate,
        bankName: db.settings.bankName,
        bankAccount: db.settings.bankAccount,
        bankHolder: db.settings.bankHolder,
      });
      const ok = await sendViaGowa(t.phone, msg, inv.id, true);
      if (ok) okCount++;
      else failCount++;

      if (i < targets.length - 1) {
        const delayMs = 5000 + Math.floor(Math.random() * 7001);
        setBulkProgress(
          `Jeda ${Math.round(delayMs / 1000)}d (${i + 1}/${targets.length})...`
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
    setBulkSending(false);
    setBulkProgress(null);
    showToast(
      `Pengingat massal selesai: ${okCount} terkirim, ${failCount} gagal.`
    );
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  // Helpers to resolve references
  const tenantMap = useMemo(
    () => new Map(db.tenants.map((t) => [t.id, t])),
    [db.tenants]
  );
  const roomMap = useMemo(
    () => new Map(db.rooms.map((r) => [r.id, r])),
    [db.rooms]
  );

  const availablePeriods = useMemo(() => {
    const set = new Set<string>([period, getCurrentPeriod()]);
    db.invoices.forEach((i) => set.add(i.period));
    db.expenses.forEach((e) => set.add(e.period));
    return Array.from(set).sort().reverse();
  }, [db.invoices, db.expenses, period]);

  const pendingVerificationInvoices = useMemo(
    () =>
      db.invoices
        .filter((inv) => inv.status === "menunggu_verifikasi")
        .sort((a, b) => (b.paidAt ?? "").localeCompare(a.paidAt ?? "")),
    [db.invoices]
  );

  const openComplaintsCount = useMemo(
    () => db.complaints.filter((c) => c.status !== "selesai").length,
    [db.complaints]
  );

  // KPI metrics for selected period
  const metrics = useMemo(() => {
    const totalRooms = db.rooms.length;
    const occupiedRooms = db.rooms.filter((r) => r.status === "terisi").length;
    const vacantRooms = db.rooms.filter((r) => r.status === "kosong").length;
    const occupancyPct =
      totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    const periodInvoices = db.invoices.filter((i) => i.period === period);
    const paidInvoices = periodInvoices.filter((i) => i.status === "lunas");
    const unpaidInvoices = periodInvoices.filter(
      (i) => i.status === "belum_bayar" || i.status === "ditolak"
    );
    const income = paidInvoices.reduce((s, i) => s + getInvoiceTotal(i), 0);
    const outstanding = unpaidInvoices.reduce(
      (s, i) => s + getInvoiceTotal(i),
      0
    );
    const periodExpenses = db.expenses.filter((e) => e.period === period);
    const expensesTotal = periodExpenses.reduce((s, e) => s + e.amount, 0);
    const netProfit = income - expensesTotal;

    return {
      totalRooms,
      occupiedRooms,
      vacantRooms,
      occupancyPct,
      periodInvoices,
      paidInvoices,
      unpaidInvoices,
      income,
      outstanding,
      expensesTotal,
      netProfit,
    };
  }, [db.rooms, db.invoices, db.expenses, period]);

  // Monthly cashflow history
  const monthlySeries = useMemo(() => {
    const periods = Array.from(
      new Set([
        ...db.invoices.map((i) => i.period),
        ...db.expenses.map((e) => e.period),
      ])
    )
      .sort()
      .slice(-6);
    return periods.map((p) => {
      const inc = db.invoices
        .filter((i) => i.period === p && i.status === "lunas")
        .reduce((s, i) => s + getInvoiceTotal(i), 0);
      const exp = db.expenses
        .filter((e) => e.period === p)
        .reduce((s, e) => s + e.amount, 0);
      return { period: p, income: inc, expense: exp, net: inc - exp };
    });
  }, [db.invoices, db.expenses]);

  const maxBarValue = useMemo(
    () =>
      Math.max(
        1,
        ...monthlySeries.flatMap((m) => [m.income, m.expense])
      ),
    [monthlySeries]
  );

  // Filtered rooms
  const filteredRooms = useMemo(() => {
    return db.rooms
      .filter((r) => (roomFloorFilter === "all" ? true : r.floor === roomFloorFilter))
      .filter((r) =>
        roomStatusFilter === "all" ? true : r.status === roomStatusFilter
      )
      .sort((a, b) => a.code.localeCompare(b.code));
  }, [db.rooms, roomFloorFilter, roomStatusFilter]);

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return db.invoices
      .filter((i) => i.period === period)
      .filter((i) =>
        invStatusFilter === "all" ? true : i.status === invStatusFilter
      )
      .filter((i) => {
        if (!q) return true;
        const t = tenantMap.get(i.tenantId);
        return (
          i.roomId.toLowerCase().includes(q) ||
          i.invoiceNo.toLowerCase().includes(q) ||
          (t?.name.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => a.roomId.localeCompare(b.roomId));
  }, [db.invoices, period, invStatusFilter, invSearch, tenantMap]);

  const filteredComplaints = useMemo(() => {
    return db.complaints
      .filter((c) => (cmpFilter === "all" ? true : c.status === cmpFilter))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [db.complaints, cmpFilter]);

  const buildWaReminderUrl = (inv: Invoice) => {
    const tenant = tenantMap.get(inv.tenantId);
    if (!tenant) return "#";
    const msg = buildReminderMessage({
      kosName: db.settings.name,
      tenantName: tenant.name,
      roomCode: inv.roomId,
      period: inv.period,
      total: getInvoiceTotal(inv),
      dueDate: inv.dueDate,
      bankName: db.settings.bankName,
      bankAccount: db.settings.bankAccount,
      bankHolder: db.settings.bankHolder,
    });
    return buildWhatsAppLink(tenant.phone, msg);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setPinError("");
    try {
      const res = await fetch("/api/auth/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput.trim() }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setPinError(json.error ?? "PIN pengelola salah.");
        return;
      }
      await refreshDb();
      setPinInput("");
    } catch {
      setPinError("Tidak dapat terhubung ke server.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setAuthed(false);
    setDb(EMPTY_DB);
    setPinInput("");
  };

  const handleGenerateBills = async () => {
    const count = await generateMonthlyInvoices(period);
    if (count === 0) {
      showToast(
        `Semua kamar terisi sudah memiliki tagihan ${formatPeriodLabel(period)}.`
      );
    } else {
      showToast(
        `${count} tagihan baru periode ${formatPeriodLabel(period)} berhasil dibuat.`
      );
    }
  };

  const handleExportInvoicesCsv = () => {
    const rows: (string | number)[][] = [
      ["No Tagihan", "Periode", "Kamar", "Penghuni", "Nominal", "Biaya Tambahan", "Total", "Jatuh Tempo", "Status", "Metode"],
      ...filteredInvoices.map((inv) => [
        inv.invoiceNo,
        inv.period,
        inv.roomId,
        tenantMap.get(inv.tenantId)?.name ?? "-",
        inv.amount,
        inv.extraFee,
        getInvoiceTotal(inv),
        inv.dueDate,
        inv.status,
        inv.paymentMethod ?? "-",
      ]),
    ];
    exportRowsToCsv(`tagihan-kosbuwatik-${period}.csv`, rows);
    showToast("File CSV tagihan diunduh.");
  };

  const handleExportFinanceCsv = () => {
    const rows: (string | number)[][] = [
      ["Periode", "Pemasukan", "Pengeluaran", "Laba Bersih"],
      ...monthlySeries.map((m) => [m.period, m.income, m.expense, m.net]),
      [],
      ["Tanggal", "Kategori", "Deskripsi", "Pengeluaran (Rp)"],
      ...db.expenses
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((e) => [e.date, e.category, e.description, e.amount]),
    ];
    exportRowsToCsv("laporan-keuangan-kosbuwatik.csv", rows);
    showToast("Laporan keuangan CSV diunduh.");
  };

  const handleDownloadJson = () => {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-kosbuwatik-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Backup JSON diunduh.");
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(expAmt);
    if (!expDesc.trim() || !num || num <= 0) return;
    addExpense({
      date: expDate,
      category: expCat,
      description: expDesc,
      amount: num,
    });
    setExpDesc("");
    setExpAmt("");
    showToast("Pengeluaran dicatat.");
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(draft);
    setSettingsSaved(true);
    showToast("Pengaturan kos & tarif berhasil disimpan.");
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-cream text-charcoal">
        <PortalNavbar />
        <div className="mx-auto max-w-md px-4 py-24 text-center text-sm text-charcoal-muted">
          Memeriksa sesi pengelola...
        </div>
      </div>
    );
  }

  // Locked screen
  if (!authed) {
    return (
      <div className="min-h-screen bg-cream text-charcoal pb-28 md:pb-16">
        <PortalNavbar />

        <main className="mx-auto flex max-w-md flex-col items-center px-4 py-16 sm:py-24">
          <SpotlightCard
            theme="light"
            spotlightColor="rgba(158, 61, 0, 0.12)"
            borderGlow={0.6}
            className="w-full rounded-3xl border border-line bg-cream-warm p-7 sm:p-9 shadow-lifted"
          >
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-charcoal text-gold">
                <Lock className="h-5 w-5" />
              </div>
              <h1 className="mt-4 font-serif text-2xl font-medium text-charcoal">
                Panel Pengelola Kos
              </h1>
              <p className="mt-1.5 text-sm text-charcoal-muted">
                Masukkan PIN pengelola untuk memverifikasi pembayaran dan
                mengatur kamar {db.settings.name}.
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="adminPin"
                  className="block text-sm font-medium text-charcoal mb-1.5"
                >
                  PIN Pengelola
                </label>
                <input
                  id="adminPin"
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Masukkan PIN"
                  className="w-full rounded-xl border border-line bg-white px-4 py-3 text-center text-lg tracking-[0.28em] placeholder:tracking-normal placeholder:text-sm tabular-nums focus:border-terracotta focus:outline-none"
                />
              </div>

              {pinError && (
                <div className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-xs text-danger">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{pinError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-full bg-charcoal py-3.5 text-sm font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60 transition-colors"
              >
                {loggingIn ? "Memverifikasi..." : "Masuk ke Panel Pengelola"}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-charcoal-subtle">
              Autentikasi server aktif (HttpOnly cookie · scrypt hash). Ganti
              PIN default di menu Pengaturan setelah login.
            </p>
          </SpotlightCard>
        </main>
      </div>
    );
  }

  const tabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "ringkasan", label: "Ringkasan", icon: LayoutDashboard },
    { id: "kamar", label: "Kamar & Penghuni", icon: BedDouble },
    {
      id: "tagihan",
      label: "Tagihan",
      icon: Receipt,
      badge: pendingVerificationInvoices.length,
    },
    { id: "keuangan", label: "Keuangan", icon: TrendingUp },
    {
      id: "keluhan",
      label: "Keluhan",
      icon: Wrench,
      badge: openComplaintsCount,
    },
    { id: "pengaturan", label: "Pengaturan", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-cream text-charcoal pb-28 md:pb-20">
      <PortalNavbar
        pendingCount={pendingVerificationInvoices.length}
        rightSlot={
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream-warm px-3 py-1.5 text-xs font-medium text-charcoal-muted hover:text-danger transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Kunci</span>
          </button>
        }
      />

      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-white shadow-lifted flex items-center gap-2 whitespace-nowrap md:bottom-5">
          <CheckCircle2 className="h-4 w-4 text-[#7EC488]" />
          <span>{toast}</span>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9 space-y-6">
        {/* Header & Period Switcher */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
              Manajemen {db.settings.name}
            </h1>
            <p className="mt-1 text-sm text-charcoal-muted">
              Kelola okupansi kamar, verifikasi pembayaran penghuni, dan arus
              kas bulanan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="periodSelect" className="sr-only">
              Pilih Periode
            </label>
            <select
              id="periodSelect"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="rounded-full border border-line bg-cream-warm px-4 py-2 text-sm font-medium text-charcoal focus:border-terracotta focus:outline-none"
            >
              {availablePeriods.map((p) => (
                <option key={p} value={p}>
                  {formatPeriodLabel(p)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleGenerateBills}
              className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-4 py-2 text-sm font-semibold text-white shadow-terracotta hover:bg-terracotta-light transition-colors"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              Buat Tagihan
            </button>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <nav className="flex gap-1.5 overflow-x-auto pb-2 border-b border-line">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  if (item.id === "pengaturan") setDraft(db.settings);
                }}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-terracotta text-white shadow-sm"
                    : "text-charcoal-muted hover:bg-cream-sand hover:text-charcoal"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${
                      active
                        ? "bg-white text-terracotta"
                        : "bg-terracotta text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ── TAB: RINGKASAN ── */}
        {tab === "ringkasan" && (
          <div className="space-y-6">
            {/* KPI strip */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <SpotlightCard
                theme="light"
                spotlightColor="rgba(158, 61, 0, 0.1)"
                className="rounded-2xl border border-line bg-cream-warm p-5 shadow-soft"
              >
                <p className="text-xs font-medium text-charcoal-muted">
                  Okupansi Kamar
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-charcoal tabular-nums">
                  {metrics.occupiedRooms}/{metrics.totalRooms}
                </p>
                <p className="mt-1 text-xs text-charcoal-subtle tabular-nums">
                  {metrics.occupancyPct}% terisi · {metrics.vacantRooms} kosong
                </p>
              </SpotlightCard>

              <SpotlightCard
                theme="light"
                spotlightColor="rgba(63, 115, 71, 0.12)"
                className="rounded-2xl border border-line bg-cream-warm p-5 shadow-soft"
              >
                <p className="text-xs font-medium text-charcoal-muted">
                  Pemasukan Lunas ({formatPeriodLabel(period, true)})
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-sage tabular-nums">
                  <CountUp
                    to={metrics.income}
                    prefix="Rp"
                    separator="."
                    duration={0.7}
                  />
                </p>
                <p className="mt-1 text-xs text-charcoal-subtle tabular-nums">
                  {metrics.paidInvoices.length} dari{" "}
                  {metrics.periodInvoices.length} tagihan lunas
                </p>
              </SpotlightCard>

              <SpotlightCard
                theme="light"
                spotlightColor="rgba(201, 150, 59, 0.16)"
                className="rounded-2xl border border-line bg-cream-warm p-5 shadow-soft"
              >
                <p className="text-xs font-medium text-charcoal-muted">
                  Menunggu Verifikasi
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-amber-badge tabular-nums">
                  {pendingVerificationInvoices.length}
                </p>
                <p className="mt-1 text-xs text-charcoal-subtle">
                  {pendingVerificationInvoices.length > 0
                    ? "Perlu dicek segera"
                    : "Semua bukti sudah dicek"}
                </p>
              </SpotlightCard>

              <SpotlightCard
                theme="light"
                spotlightColor="rgba(180, 35, 24, 0.1)"
                className="rounded-2xl border border-line bg-cream-warm p-5 shadow-soft"
              >
                <p className="text-xs font-medium text-charcoal-muted">
                  Belum Terbayar ({formatPeriodLabel(period, true)})
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-danger tabular-nums">
                  <CountUp
                    to={metrics.outstanding}
                    prefix="Rp"
                    separator="."
                    duration={0.7}
                  />
                </p>
                <p className="mt-1 text-xs text-charcoal-subtle tabular-nums">
                  {metrics.unpaidInvoices.length} penghuni belum lunas
                </p>
              </SpotlightCard>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Pending Verification Queue */}
              <section className="lg:col-span-6 rounded-3xl border border-line bg-cream-warm p-6 shadow-soft">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-xl font-medium text-charcoal flex items-center gap-2">
                    <Clock className="h-5 w-5 text-gold" />
                    Antrean Verifikasi
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setInvStatusFilter("menunggu_verifikasi");
                      setTab("tagihan");
                    }}
                    className="text-xs font-medium text-terracotta hover:underline"
                  >
                    Lihat semua
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  {pendingVerificationInvoices.length === 0 ? (
                    <div className="rounded-2xl bg-cream-sand/60 p-8 text-center text-sm text-charcoal-muted">
                      Tidak ada bukti transfer yang menunggu verifikasi.
                    </div>
                  ) : (
                    pendingVerificationInvoices.map((inv) => {
                      const t = tenantMap.get(inv.tenantId);
                      return (
                        <div
                          key={inv.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-3.5"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {inv.proofImage && (
                              <img
                                src={inv.proofImage}
                                alt="Bukti"
                                className="h-12 w-12 shrink-0 rounded-xl border border-line object-cover bg-cream-sand"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-charcoal">
                                {t?.name ?? "Penghuni"} · Kamar {inv.roomId}
                              </p>
                              <p className="text-xs text-charcoal-muted tabular-nums">
                                {formatRupiah(getInvoiceTotal(inv))} ·{" "}
                                {formatPeriodLabel(inv.period, true)}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setVerifyTarget(inv)}
                            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-terracotta px-3.5 py-2 text-xs font-semibold text-white hover:bg-terracotta-light transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Periksa
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              {/* Unpaid follow-up */}
              <section className="lg:col-span-6 rounded-3xl border border-line bg-cream-warm p-6 shadow-soft">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-xl font-medium text-charcoal flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-terracotta" />
                    Pengingat Belum Bayar
                  </h2>
                  {metrics.unpaidInvoices.length > 0 && (
                    <button
                      type="button"
                      disabled={bulkSending}
                      onClick={handleBulkRemindGowa}
                      className="inline-flex items-center gap-1 rounded-full bg-charcoal px-3 py-1.5 text-xs font-semibold text-white hover:bg-charcoal-soft disabled:opacity-50"
                      title="Kirim pengingat ke semua penghuni belum bayar melalui GOWA"
                    >
                      <Send className="h-3 w-3" />
                      {bulkSending ? bulkProgress ?? "Mengirim..." : "Blast GOWA"}
                    </button>
                  )}
                </div>

                <div className="mt-4 space-y-3">
                  {metrics.unpaidInvoices.length === 0 ? (
                    <div className="rounded-2xl bg-sage-soft p-8 text-center text-sm text-sage">
                      Seluruh tagihan periode ini sudah lunas!
                    </div>
                  ) : (
                    metrics.unpaidInvoices.map((inv) => {
                      const t = tenantMap.get(inv.tenantId);
                      const overdue = isInvoiceOverdue(inv);
                      return (
                        <div
                          key={inv.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-3.5"
                        >
                          <div>
                            <p className="text-sm font-semibold text-charcoal">
                              {t?.name ?? "Penghuni"} · Kamar {inv.roomId}
                            </p>
                            <p
                              className={`text-xs tabular-nums ${
                                overdue
                                  ? "text-danger font-medium"
                                  : "text-charcoal-muted"
                              }`}
                            >
                              {formatRupiah(getInvoiceTotal(inv))} · Tempo{" "}
                              {formatDateID(inv.dueDate)}
                              {overdue ? " (Terlambat)" : ""}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={sendingWaId === inv.id}
                              onClick={() => handleSendReminderGowa(inv)}
                              className="inline-flex items-center gap-1 rounded-full bg-terracotta px-3 py-1.5 text-xs font-semibold text-white hover:bg-terracotta-light disabled:opacity-50"
                              title="Kirim otomatis via GOWA"
                            >
                              <Send className="h-3 w-3" />
                              {sendingWaId === inv.id ? "..." : "Kirim"}
                            </button>
                            <a
                              href={buildWaReminderUrl(inv)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                              title="Buka link wa.me manual"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              WA
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                markInvoicePaidManual(inv.id, "tunai");
                                showToast(
                                  `Tagihan kamar ${inv.roomId} ditandai lunas (Tunai).`
                                );
                              }}
                              className="rounded-full border border-sage/30 bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage hover:bg-sage hover:text-white transition-colors"
                            >
                              Lunas
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ── TAB: KAMAR & PENGHUNI ── */}
        {tab === "kamar" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(["all", 1, 2] as const).map((f) => (
                  <button
                    key={String(f)}
                    type="button"
                    onClick={() => setRoomFloorFilter(f)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      roomFloorFilter === f
                        ? "bg-charcoal text-white"
                        : "bg-cream-sand text-charcoal-muted hover:text-charcoal"
                    }`}
                  >
                    {f === "all" ? "Semua Lantai" : `Lantai ${f}`}
                  </button>
                ))}
                <span className="w-px bg-line mx-1" />
                {(
                  [
                    ["all", "Semua"],
                    ["terisi", "Terisi"],
                    ["kosong", "Kosong"],
                    ["perbaikan", "Perbaikan"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setRoomStatusFilter(val)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      roomStatusFilter === val
                        ? "bg-terracotta text-white"
                        : "bg-cream-sand text-charcoal-muted hover:text-charcoal"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setAddRoomOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/40 bg-cream-warm px-4 py-2 text-xs font-semibold text-terracotta hover:bg-terracotta hover:text-white transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Kamar
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRooms.map((r) => {
                const resident = db.tenants.find(
                  (t) => t.active && t.roomId === r.id
                );
                return (
                  <article
                    key={r.id}
                    className="flex flex-col justify-between rounded-2xl border border-line bg-cream-warm p-5 shadow-soft"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-serif text-xl font-semibold text-charcoal">
                              Kamar {r.code}
                            </h3>
                            <span className="text-xs text-charcoal-subtle">
                              Lt. {r.floor}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-charcoal-muted tabular-nums">
                            {r.type} · {formatRupiah(r.price)}/bln
                          </p>
                        </div>
                        <RoomStatusBadge status={r.status} />
                      </div>

                      {resident ? (
                        <div className="mt-4 flex items-center gap-3 rounded-xl bg-cream-sand/70 p-3">
                          {resident.avatar ? (
                            <img
                              src={resident.avatar}
                              alt={resident.name}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-terracotta-soft font-serif font-semibold text-terracotta">
                              {resident.name.charAt(0)}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-charcoal">
                              {resident.name}
                            </p>
                            <p className="text-xs text-charcoal-muted tabular-nums">
                              {resident.occupation} · Masuk{" "}
                              {formatDateID(resident.checkInDate)}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 rounded-xl border border-dashed border-charcoal/15 p-3 text-xs text-charcoal-subtle">
                          {r.notes || "Kamar siap ditempati penghuni baru."}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3.5">
                      {resident ? (
                        <>
                          <a
                            href={buildWhatsAppLink(
                              resident.phone,
                              `Halo ${resident.name}, ini dari pengelola ${db.settings.name}.`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 px-3 py-1.5 text-xs font-medium text-[#177A3B] hover:bg-[#25D366]/25"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WA
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              setTenantModal({
                                mode: "edit",
                                tenant: resident,
                                room: r,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-charcoal-muted hover:text-charcoal"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Check-out ${resident.name} dari Kamar ${r.code}? Kamar akan kembali kosong.`
                                )
                              ) {
                                checkOutTenant(resident.id);
                                showToast(`${resident.name} telah check-out.`);
                              }
                            }}
                            className="ml-auto inline-flex items-center gap-1 rounded-full border border-danger/25 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger-soft"
                          >
                            <UserMinus className="h-3 w-3" />
                            Keluar
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setTenantModal({ mode: "checkin", room: r })
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-terracotta px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-terracotta-light"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            Isi Penghuni
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateRoom(r.id, {
                                status:
                                  r.status === "perbaikan"
                                    ? "kosong"
                                    : "perbaikan",
                              })
                            }
                            className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-charcoal-muted hover:text-charcoal"
                          >
                            {r.status === "perbaikan"
                              ? "Selesai Perbaikan"
                              : "Set Perbaikan"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(`Hapus kamar ${r.code} permanen?`)
                              ) {
                                deleteRoom(r.id);
                                showToast(`Kamar ${r.code} dihapus.`);
                              }
                            }}
                            className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded-full text-charcoal-subtle hover:bg-danger-soft hover:text-danger"
                            aria-label={`Hapus kamar ${r.code}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ── TAB: TAGIHAN ── */}
        {tab === "tagihan" && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-subtle" />
                  <input
                    type="text"
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="Cari nama / kamar..."
                    className="rounded-full border border-line bg-cream-warm pl-9 pr-4 py-2 text-sm focus:border-terracotta focus:outline-none"
                  />
                </div>

                <select
                  value={invStatusFilter}
                  onChange={(e) =>
                    setInvStatusFilter(e.target.value as "all" | InvoiceStatus)
                  }
                  className="rounded-full border border-line bg-cream-warm px-3.5 py-2 text-sm focus:border-terracotta focus:outline-none"
                >
                  <option value="all">Semua Status</option>
                  <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
                  <option value="belum_bayar">Belum Bayar</option>
                  <option value="lunas">Lunas</option>
                  <option value="ditolak">Ditolak</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleExportInvoicesCsv}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream-warm px-4 py-2 text-xs font-semibold text-charcoal hover:border-terracotta hover:text-terracotta transition-colors self-start sm:self-auto"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh CSV
              </button>
            </div>

            <div className="overflow-hidden rounded-3xl border border-line bg-cream-warm shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-cream-sand/65 text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                      <th className="px-5 py-3.5">Kamar &amp; Penghuni</th>
                      <th className="px-4 py-3.5">Tagihan</th>
                      <th className="px-4 py-3.5">Total</th>
                      <th className="px-4 py-3.5">Jatuh Tempo</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredInvoices.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-10 text-center text-sm text-charcoal-muted"
                        >
                          Tidak ada tagihan yang cocok. Klik &ldquo;Buat
                          Tagihan&rdquo; untuk membuat tagihan{" "}
                          {formatPeriodLabel(period)}.
                        </td>
                      </tr>
                    ) : (
                      filteredInvoices.map((inv) => {
                        const t = tenantMap.get(inv.tenantId);
                        return (
                          <tr
                            key={inv.id}
                            className="hover:bg-cream-sand/30 transition-colors"
                          >
                            <td className="px-5 py-3.5">
                              <p className="font-semibold text-charcoal">
                                {inv.roomId} · {t?.name ?? "Ex-Penghuni"}
                              </p>
                              <p className="text-xs text-charcoal-subtle tabular-nums">
                                {t?.phone ?? "-"}
                              </p>
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="tabular-nums text-xs font-medium text-charcoal">
                                {inv.invoiceNo}
                              </p>
                              {inv.extraFee > 0 && (
                                <p className="text-xs text-amber-badge tabular-nums">
                                  +{formatRupiah(inv.extraFee)} ({inv.extraNote})
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-charcoal tabular-nums">
                              {formatRupiah(getInvoiceTotal(inv))}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-charcoal-muted tabular-nums">
                              {formatDateID(inv.dueDate)}
                            </td>
                            <td className="px-4 py-3.5">
                              <InvoiceBadge invoice={inv} />
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center justify-end gap-1.5">
                                {inv.status === "menunggu_verifikasi" && (
                                  <button
                                    type="button"
                                    onClick={() => setVerifyTarget(inv)}
                                    className="rounded-full bg-terracotta px-3 py-1.5 text-xs font-semibold text-white hover:bg-terracotta-light"
                                  >
                                    Verifikasi
                                  </button>
                                )}
                                {(inv.status === "belum_bayar" ||
                                  inv.status === "ditolak") && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => setExtraFeeTarget(inv)}
                                      className="rounded-full border border-line px-2.5 py-1.5 text-xs text-charcoal-muted hover:text-charcoal"
                                      title="Atur biaya tambahan"
                                    >
                                      +Biaya
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        markInvoicePaidManual(inv.id, "tunai");
                                        showToast(
                                          `Tagihan ${inv.roomId} ditandai lunas.`
                                        );
                                      }}
                                      className="rounded-full bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage hover:bg-sage hover:text-white transition-colors"
                                    >
                                      Tandai Lunas
                                    </button>
                                    <button
                                      type="button"
                                      disabled={sendingWaId === inv.id}
                                      onClick={() => handleSendReminderGowa(inv)}
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-terracotta-soft text-terracotta hover:bg-terracotta hover:text-white disabled:opacity-50 transition-colors"
                                      title="Kirim pengingat otomatis via GOWA"
                                    >
                                      <Send className="h-3.5 w-3.5" />
                                    </button>
                                    <a
                                      href={buildWaReminderUrl(inv)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366]/15 text-[#177A3B] hover:bg-[#25D366]/25"
                                      title="Kirim pengingat WhatsApp manual"
                                    >
                                      <MessageCircle className="h-3.5 w-3.5" />
                                    </a>
                                  </>
                                )}
                                {inv.status === "lunas" && inv.proofImage && (
                                  <button
                                    type="button"
                                    onClick={() => setVerifyTarget(inv)}
                                    className="rounded-full border border-line px-3 py-1.5 text-xs text-charcoal-muted hover:text-charcoal"
                                  >
                                    Bukti
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (
                                      window.confirm(
                                        `Hapus tagihan ${inv.invoiceNo}?`
                                      )
                                    ) {
                                      deleteInvoice(inv.id);
                                      showToast("Tagihan dihapus.");
                                    }
                                  }}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-charcoal-subtle hover:bg-danger-soft hover:text-danger"
                                  title="Hapus tagihan"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB: KEUANGAN ── */}
        {tab === "keuangan" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-line bg-cream-warm p-5 shadow-soft">
                <p className="text-xs font-medium text-charcoal-muted">
                  Pemasukan ({formatPeriodLabel(period, true)})
                </p>
                <p className="mt-1.5 font-serif text-3xl font-semibold text-sage tabular-nums">
                  {formatRupiah(metrics.income)}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-cream-warm p-5 shadow-soft">
                <p className="text-xs font-medium text-charcoal-muted">
                  Pengeluaran ({formatPeriodLabel(period, true)})
                </p>
                <p className="mt-1.5 font-serif text-3xl font-semibold text-danger tabular-nums">
                  {formatRupiah(metrics.expensesTotal)}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-charcoal p-5 text-cream shadow-soft">
                <p className="text-xs text-cream/70">
                  Laba Bersih ({formatPeriodLabel(period, true)})
                </p>
                <p className="mt-1.5 font-serif text-3xl font-semibold text-gold tabular-nums">
                  {formatRupiah(metrics.netProfit)}
                </p>
              </div>
            </div>

            {/* Monthly Bar Overview */}
            <section className="rounded-3xl border border-line bg-cream-warm p-6 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-medium text-charcoal">
                    Arus Kas Bulanan
                  </h2>
                  <p className="text-xs text-charcoal-muted">
                    Perbandingan pemasukan lunas &amp; pengeluaran operasional
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportFinanceCsv}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-charcoal hover:border-terracotta hover:text-terracotta"
                >
                  <Download className="h-3.5 w-3.5" />
                  Unduh Laporan CSV
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {monthlySeries.map((m) => (
                  <div key={m.period} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-charcoal">
                        {formatPeriodLabel(m.period)}
                      </span>
                      <span className="text-charcoal-muted tabular-nums">
                        Masuk{" "}
                        <strong className="text-sage">
                          {formatRupiahCompact(m.income)}
                        </strong>{" "}
                        · Keluar{" "}
                        <strong className="text-danger">
                          {formatRupiahCompact(m.expense)}
                        </strong>{" "}
                        · Bersih{" "}
                        <strong className="text-charcoal">
                          {formatRupiahCompact(m.net)}
                        </strong>
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-sand">
                        <div
                          className="h-full rounded-full bg-sage transition-all duration-500"
                          style={{
                            width: `${Math.round((m.income / maxBarValue) * 100)}%`,
                          }}
                        />
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-sand">
                        <div
                          className="h-full rounded-full bg-terracotta/75 transition-all duration-500"
                          style={{
                            width: `${Math.round((m.expense / maxBarValue) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Add expense */}
              <section className="lg:col-span-5 rounded-3xl border border-line bg-cream-warm p-6 shadow-soft self-start">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  Catat Pengeluaran
                </h2>
                <form onSubmit={handleAddExpense} className="mt-4 space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-charcoal mb-1">
                        Tanggal
                      </label>
                      <input
                        type="date"
                        value={expDate}
                        onChange={(e) => setExpDate(e.target.value)}
                        required
                        className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-charcoal mb-1">
                        Nominal (Rp)
                      </label>
                      <input
                        type="number"
                        min={1000}
                        step={1000}
                        value={expAmt}
                        onChange={(e) => setExpAmt(e.target.value)}
                        placeholder="150000"
                        required
                        className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-charcoal mb-1">
                      Kategori
                    </label>
                    <select
                      value={expCat}
                      onChange={(e) =>
                        setExpCat(e.target.value as ExpenseCategory)
                      }
                      className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-terracotta focus:outline-none"
                    >
                      <option value="Internet & WiFi">Internet &amp; WiFi</option>
                      <option value="Air & Kebersihan">Air &amp; Kebersihan</option>
                      <option value="Listrik Umum">Listrik Umum</option>
                      <option value="Perawatan">Perawatan &amp; Servis</option>
                      <option value="Lainnya">Lainnya</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-charcoal mb-1">
                      Keterangan
                    </label>
                    <input
                      type="text"
                      value={expDesc}
                      onChange={(e) => setExpDesc(e.target.value)}
                      placeholder="Contoh: Beli token lampu lorong"
                      required
                      className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-terracotta py-3 text-sm font-semibold text-white shadow-terracotta hover:bg-terracotta-light"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah Pengeluaran
                  </button>
                </form>
              </section>

              {/* Expense ledger */}
              <section className="lg:col-span-7 rounded-3xl border border-line bg-cream-warm p-6 shadow-soft">
                <h2 className="font-serif text-xl font-medium text-charcoal">
                  Daftar Pengeluaran ({formatPeriodLabel(period)})
                </h2>
                <div className="mt-4 divide-y divide-line">
                  {db.expenses.filter((e) => e.period === period).length === 0 ? (
                    <p className="py-8 text-center text-sm text-charcoal-muted">
                      Belum ada pengeluaran dicatat pada periode ini.
                    </p>
                  ) : (
                    db.expenses
                      .filter((e) => e.period === period)
                      .sort((a, b) => b.date.localeCompare(a.date))
                      .map((e) => (
                        <div
                          key={e.id}
                          className="flex items-center justify-between gap-3 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-charcoal">
                              {e.description}
                            </p>
                            <p className="text-xs text-charcoal-subtle tabular-nums">
                              {e.category} · {formatDateID(e.date)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="text-sm font-semibold text-danger tabular-nums">
                              -{formatRupiah(e.amount)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                deleteExpense(e.id);
                                showToast("Pengeluaran dihapus.");
                              }}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-charcoal-subtle hover:bg-danger-soft hover:text-danger"
                              aria-label="Hapus pengeluaran"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ── TAB: KELUHAN ── */}
        {tab === "keluhan" && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["all", "Semua"],
                  ["baru", "Baru"],
                  ["diproses", "Diproses"],
                  ["selesai", "Selesai"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCmpFilter(val)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    cmpFilter === val
                      ? "bg-terracotta text-white"
                      : "bg-cream-sand text-charcoal-muted hover:text-charcoal"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {filteredComplaints.length === 0 ? (
                <div className="rounded-3xl border border-line bg-cream-warm p-10 text-center text-sm text-charcoal-muted">
                  Tidak ada laporan kendala pada filter ini.
                </div>
              ) : (
                filteredComplaints.map((c) => {
                  const t = tenantMap.get(c.tenantId);
                  return (
                    <article
                      key={c.id}
                      className="rounded-3xl border border-line bg-cream-warm p-5 sm:p-6 shadow-soft space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-lg font-medium text-charcoal">
                            {c.title}
                          </h3>
                          <p className="text-xs text-charcoal-muted tabular-nums">
                            Kamar {c.roomId} · {t?.name ?? "Penghuni"} ·{" "}
                            {c.category} · {formatDateID(c.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <ComplaintBadge status={c.status} />
                          <select
                            value={c.status}
                            onChange={(e) => {
                              updateComplaint(c.id, {
                                status: e.target.value as ComplaintStatus,
                              });
                              showToast("Status laporan diperbarui.");
                            }}
                            className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium focus:border-terracotta focus:outline-none"
                          >
                            <option value="baru">Baru</option>
                            <option value="diproses">Diproses</option>
                            <option value="selesai">Selesai</option>
                          </select>
                        </div>
                      </div>

                      <p className="text-sm text-charcoal-muted">
                        {c.description}
                      </p>

                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center pt-2 border-t border-line">
                        <input
                          type="text"
                          defaultValue={c.managerNote ?? ""}
                          placeholder="Tulis catatan tindak lanjut untuk penghuni..."
                          onBlur={(e) => {
                            if (e.target.value !== (c.managerNote ?? "")) {
                              updateComplaint(c.id, {
                                managerNote: e.target.value,
                              });
                              showToast("Catatan tindak lanjut disimpan.");
                            }
                          }}
                          className="flex-1 rounded-xl border border-line bg-white px-3.5 py-2 text-xs focus:border-terracotta focus:outline-none"
                        />
                        {t && (
                          <a
                            href={buildWhatsAppLink(
                              t.phone,
                              `Halo ${t.name} (Kamar ${c.roomId}), terkait laporan "${c.title}": `
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366]/15 px-3.5 py-2 text-xs font-semibold text-[#177A3B] hover:bg-[#25D366]/25"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Balas WA
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ── TAB: PENGATURAN ── */}
        {tab === "pengaturan" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-8 rounded-3xl border border-line bg-cream-warm p-6 sm:p-7 shadow-soft space-y-5"
            >
              <h2 className="font-serif text-xl font-medium text-charcoal">
                Profil Kos, Tarif &amp; Rekening
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Nama Kos
                  </label>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) =>
                      setDraft({ ...draft, name: e.target.value })
                    }
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    WhatsApp Pengelola (628...)
                  </label>
                  <input
                    type="text"
                    value={draft.whatsapp}
                    onChange={(e) =>
                      setDraft({ ...draft, whatsapp: e.target.value })
                    }
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Tarif Standar / bulan (Rp)
                  </label>
                  <input
                    type="number"
                    value={draft.standarPrice}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        standarPrice: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Tarif Premium / bulan (Rp)
                  </label>
                  <input
                    type="number"
                    value={draft.premiumPrice}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        premiumPrice: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Nama Bank
                  </label>
                  <input
                    type="text"
                    value={draft.bankName}
                    onChange={(e) =>
                      setDraft({ ...draft, bankName: e.target.value })
                    }
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Nomor Rekening
                  </label>
                  <input
                    type="text"
                    value={draft.bankAccount}
                    onChange={(e) =>
                      setDraft({ ...draft, bankAccount: e.target.value })
                    }
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Atas Nama Rekening
                  </label>
                  <input
                    type="text"
                    value={draft.bankHolder}
                    onChange={(e) =>
                      setDraft({ ...draft, bankHolder: e.target.value })
                    }
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Tanggal Jatuh Tempo (1–28)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={28}
                    value={draft.dueDay}
                    onChange={(e) =>
                      setDraft({ ...draft, dueDay: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Nama WiFi
                  </label>
                  <input
                    type="text"
                    value={draft.wifiName}
                    onChange={(e) =>
                      setDraft({ ...draft, wifiName: e.target.value })
                    }
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Password WiFi
                  </label>
                  <input
                    type="text"
                    value={draft.wifiPassword}
                    onChange={(e) =>
                      setDraft({ ...draft, wifiPassword: e.target.value })
                    }
                    className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-charcoal mb-1">
                    Ganti PIN Panel Pengelola
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={draft.adminPin}
                    onChange={(e) =>
                      setDraft({ ...draft, adminPin: e.target.value })
                    }
                    placeholder="Kosongkan jika tidak ingin ubah PIN"
                    className="w-full max-w-[260px] rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm tabular-nums placeholder:text-xs placeholder:text-charcoal-subtle focus:border-terracotta focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-white shadow-terracotta hover:bg-terracotta-light"
                >
                  Simpan Pengaturan
                </button>
                {settingsSaved && (
                  <span className="text-xs font-medium text-sage">
                    Tersimpan!
                  </span>
                )}
              </div>
            </form>

            <section className="lg:col-span-4 space-y-4">
              {/* GOWA WhatsApp Gateway card */}
              <div className="rounded-3xl border border-line bg-cream-warm p-6 shadow-soft space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-lg font-medium text-charcoal">
                      Gateway WhatsApp (GOWA)
                    </h2>
                    <p className="text-xs text-charcoal-subtle">
                      go-whatsapp-web-multidevice
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                      gowaStatus.readyDevice
                        ? "bg-sage-soft text-sage"
                        : gowaStatus.reachable
                        ? "bg-amber-soft text-amber-badge"
                        : "bg-cream-sand text-charcoal-muted"
                    }`}
                  >
                    {gowaStatus.readyDevice
                      ? "Terhubung"
                      : gowaStatus.reachable
                      ? "Perlu Pair QR"
                      : gowaStatus.checked
                      ? "Offline"
                      : "Belum Dicek"}
                  </span>
                </div>

                {gowaStatus.version && (
                  <p className="text-xs text-charcoal-muted tabular-nums">
                    Versi server: <strong>{gowaStatus.version}</strong>
                    {gowaStatus.readyDevice &&
                      ` · Device: ${
                        gowaStatus.readyDevice.phone_number ||
                        gowaStatus.readyDevice.id
                      }`}
                  </p>
                )}

                {gowaStatus.error && (
                  <p className="rounded-xl bg-amber-soft px-3 py-2 text-xs text-amber-badge">
                    {gowaStatus.error}
                  </p>
                )}

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={gowaStatus.loading}
                    onClick={checkGowaStatus}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-charcoal py-2.5 text-xs font-semibold text-white hover:bg-charcoal-soft disabled:opacity-50"
                  >
                    <RefreshCcw className="h-3.5 w-3.5" />
                    {gowaStatus.loading ? "Mengecek..." : "Cek Koneksi GOWA"}
                  </button>
                  <button
                    type="button"
                    disabled={sendingWaId === "test"}
                    onClick={() =>
                      sendViaGowa(
                        db.settings.whatsapp,
                        `Tes koneksi GOWA dari Panel Pengelola ${db.settings.name}. Gateway WhatsApp siap digunakan!`,
                        "test"
                      )
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-terracotta/40 bg-white py-2.5 text-xs font-semibold text-terracotta hover:bg-terracotta hover:text-white disabled:opacity-50 transition-colors"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {sendingWaId === "test"
                      ? "Mengirim..."
                      : "Kirim Pesan Tes ke WA Admin"}
                  </button>
                  <a
                    href={gowaStatus.dashboardUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-cream-sand py-2 text-xs font-medium text-charcoal hover:border-terracotta hover:text-terracotta transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Buka Dashboard Pairing GOWA
                  </a>
                </div>
              </div>

              <div className="rounded-3xl border border-line bg-cream-warm p-6 shadow-soft space-y-3">
                <h2 className="font-serif text-lg font-medium text-charcoal">
                  Backup Data PostgreSQL
                </h2>
                <p className="text-xs leading-relaxed text-charcoal-muted">
                  Data tersimpan aman di database PostgreSQL server. Unduh
                  snapshot JSON kapan saja untuk arsip lokal.
                </p>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white py-2.5 text-xs font-semibold text-charcoal hover:border-terracotta hover:text-terracotta"
                >
                  <Download className="h-3.5 w-3.5" />
                  Unduh Backup JSON
                </button>
              </div>

              {allowDemoReset && (
                <div className="rounded-3xl border border-danger/20 bg-danger-soft/60 p-6 space-y-3">
                  <h3 className="font-serif text-base font-medium text-danger">
                    Reset Data Simulasi
                  </h3>
                  <p className="text-xs leading-relaxed text-danger/90">
                    Kembalikan seluruh kamar, penghuni, tagihan, dan pengeluaran ke
                    data contoh awal.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Reset seluruh data ke contoh awal? Perubahan lokal akan hilang."
                        )
                      ) {
                        void resetDemoData();
                      }
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-danger py-2.5 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset ke Data Demo
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Modals */}
      {verifyTarget && (
        <VerifyProofModal
          invoice={verifyTarget}
          tenant={tenantMap.get(verifyTarget.tenantId)}
          room={roomMap.get(verifyTarget.roomId)}
          onClose={() => setVerifyTarget(null)}
          onApprove={async (sendWaReceipt) => {
            const target = verifyTarget;
            const res = await verifyInvoice(target.id);
            setVerifyTarget(null);
            if (!res.ok) return;
            if (sendWaReceipt) {
              const t = tenantMap.get(target.tenantId);
              if (t) {
                const msg = buildReceiptMessage({
                  kosName: db.settings.name,
                  tenantName: t.name,
                  roomCode: target.roomId,
                  invoiceNo: target.invoiceNo,
                  period: target.period,
                  total: getInvoiceTotal(target),
                  paymentMethod: target.paymentMethod,
                });
                const ok = await sendViaGowa(t.phone, msg, target.id, true);
                showToast(
                  ok
                    ? `Tagihan ${target.invoiceNo} Lunas & kuitansi terkirim ke WA.`
                    : `Tagihan ${target.invoiceNo} diverifikasi Lunas (WA GOWA belum terhubung).`
                );
                return;
              }
            }
            showToast(`Tagihan ${target.invoiceNo} diverifikasi Lunas.`);
          }}
          onReject={(reason) => {
            rejectInvoice(verifyTarget.id, reason);
            showToast(`Bukti ${verifyTarget.invoiceNo} ditolak.`);
            setVerifyTarget(null);
          }}
        />
      )}

      {tenantModal && (
        <TenantModal
          mode={tenantModal.mode}
          room={tenantModal.room}
          tenant={tenantModal.tenant}
          availableRooms={db.rooms.filter((r) => r.status === "kosong")}
          defaultPeriod={period}
          onClose={() => setTenantModal(null)}
          onSave={(data) => {
            if (tenantModal.mode === "checkin") {
              addTenant(data);
              showToast(`${data.name} berhasil check-in ke Kamar ${data.roomId}.`);
            } else if (tenantModal.tenant) {
              updateTenant(tenantModal.tenant.id, {
                name: data.name,
                phone: data.phone,
                occupation: data.occupation,
                emergencyContact: data.emergencyContact,
                roomId: data.roomId,
                pin: data.pin,
                checkInDate: data.checkInDate,
              });
              showToast(`Data ${data.name} diperbarui.`);
            }
            setTenantModal(null);
          }}
        />
      )}

      {addRoomOpen && (
        <AddRoomModal
          standarPrice={db.settings.standarPrice}
          premiumPrice={db.settings.premiumPrice}
          onClose={() => setAddRoomOpen(false)}
          onSave={(data) => {
            addRoom(data);
            showToast(`Kamar ${data.code.toUpperCase()} ditambahkan.`);
            setAddRoomOpen(false);
          }}
        />
      )}

      {extraFeeTarget && (
        <ExtraFeeModal
          invoice={extraFeeTarget}
          onClose={() => setExtraFeeTarget(null)}
          onSave={(fee, note) => {
            updateInvoiceExtra(extraFeeTarget.id, fee, note);
            showToast("Biaya tambahan diperbarui.");
            setExtraFeeTarget(null);
          }}
        />
      )}
    </div>
  );
}
