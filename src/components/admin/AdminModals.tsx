"use client";

import React, { useState } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";
import {
  formatDateID,
  formatPeriodLabel,
  formatRupiah,
  getInvoiceTotal,
} from "@/lib/kos-format";
import type { Invoice, Room, RoomType, Tenant } from "@/lib/kos-types";

/* ── Verify / Reject Payment Modal ── */
export function VerifyProofModal({
  invoice,
  tenant,
  room,
  onClose,
  onApprove,
  onReject,
}: {
  invoice: Invoice;
  tenant?: Tenant;
  room?: Room;
  onClose: () => void;
  onApprove: (sendWaReceipt: boolean) => void;
  onReject: (reason: string) => void;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [sendWaReceipt, setSendWaReceipt] = useState(true);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-cream-warm p-6 shadow-lifted"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-cream-sand text-charcoal hover:bg-cream-deep transition-colors"
          aria-label="Tutup"
        >
          <X className="h-4 w-4" />
        </button>

        <h3 className="font-serif text-xl font-medium text-charcoal pr-8">
          Verifikasi Bukti Pembayaran
        </h3>
        <p className="mt-1 text-xs text-charcoal-muted tabular-nums">
          {invoice.invoiceNo} · {formatPeriodLabel(invoice.period)}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-line bg-white p-4 text-sm">
          <div>
            <dt className="text-xs text-charcoal-subtle">Penghuni</dt>
            <dd className="font-semibold text-charcoal">
              {tenant?.name ?? "Penghuni"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-charcoal-subtle">Kamar</dt>
            <dd className="font-semibold text-charcoal">
              {room ? `${room.code} (${room.type})` : invoice.roomId}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-charcoal-subtle">Total Tagihan</dt>
            <dd className="font-semibold text-terracotta tabular-nums">
              {formatRupiah(getInvoiceTotal(invoice))}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-charcoal-subtle">Metode &amp; Tanggal</dt>
            <dd className="font-medium text-charcoal tabular-nums">
              {(invoice.paymentMethod ?? "transfer").toUpperCase()} ·{" "}
              {formatDateID(invoice.paidAt)}
            </dd>
          </div>
          {invoice.proofNote && (
            <div className="col-span-2 border-t border-line pt-2.5">
              <dt className="text-xs text-charcoal-subtle">Catatan Penghuni</dt>
              <dd className="text-sm text-charcoal mt-0.5">
                &ldquo;{invoice.proofNote}&rdquo;
              </dd>
            </div>
          )}
        </dl>

        {invoice.proofImage && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-cream-sand p-2">
            <img
              src={invoice.proofImage}
              alt="Bukti pembayaran penghuni"
              className="max-h-72 w-full rounded-xl object-contain"
            />
          </div>
        )}

        {!rejecting ? (
          <div className="mt-5 space-y-3">
            <label className="flex items-center gap-2.5 rounded-xl bg-cream-sand px-3.5 py-2.5 text-xs text-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={sendWaReceipt}
                onChange={(e) => setSendWaReceipt(e.target.checked)}
                className="h-4 w-4 accent-terracotta rounded"
              />
              <span>
                Kirim kuitansi otomatis ke WhatsApp penghuni via GOWA (jika terhubung)
              </span>
            </label>
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setRejecting(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-danger/30 bg-danger-soft px-5 py-2.5 text-sm font-semibold text-danger hover:bg-danger hover:text-white transition-colors"
              >
                <XCircle className="h-4 w-4" />
                Tolak Bukti
              </button>
              <button
                type="button"
                onClick={() => onApprove(sendWaReceipt)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-sage px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
              >
                <CheckCircle2 className="h-4 w-4" />
                Setujui &amp; Lunas
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-3 border-t border-line pt-4">
            <label
              htmlFor="rejectReason"
              className="block text-sm font-medium text-charcoal"
            >
              Alasan penolakan (catatan internal)
            </label>
            <input
              id="rejectReason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Contoh: Foto buram atau nominal transfer kurang"
              className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-danger focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejecting(false)}
                className="rounded-full border border-line px-4 py-2 text-sm text-charcoal-muted hover:text-charcoal"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => onReject(reason)}
                className="rounded-full bg-danger px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                Konfirmasi Tolak
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Add / Check-in Tenant Modal ── */
export function TenantModal({
  mode,
  room,
  tenant,
  availableRooms,
  defaultPeriod,
  onClose,
  onSave,
}: {
  mode: "checkin" | "edit";
  room?: Room;
  tenant?: Tenant;
  availableRooms: Room[];
  defaultPeriod: string;
  onClose: () => void;
  onSave: (data: {
    name: string;
    phone: string;
    occupation: string;
    emergencyContact: string;
    roomId: string;
    pin: string;
    checkInDate: string;
    createInitialInvoice: boolean;
    initialPeriod: string;
  }) => void;
}) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [name, setName] = useState(tenant?.name ?? "");
  const [phone, setPhone] = useState(tenant?.phone ?? "");
  const [occupation, setOccupation] = useState(tenant?.occupation ?? "Mahasiswa");
  const [emergencyContact, setEmergencyContact] = useState(
    tenant?.emergencyContact ?? ""
  );
  const [roomId, setRoomId] = useState(
    tenant?.roomId ?? room?.id ?? availableRooms[0]?.id ?? ""
  );
  const [pin] = useState("");
  const [checkInDate, setCheckInDate] = useState(tenant?.checkInDate ?? todayStr);
  const [createInitialInvoice, setCreateInitialInvoice] = useState(
    mode === "checkin"
  );
  const [err, setErr] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !roomId) {
      setErr("Nama, nomor WhatsApp, dan kamar wajib diisi.");
      return;
    }
    onSave({
      name,
      phone,
      occupation,
      emergencyContact,
      roomId,
      pin,
      checkInDate,
      createInitialInvoice,
      initialPeriod: defaultPeriod,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-line bg-cream-warm p-6 shadow-lifted"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-cream-sand text-charcoal hover:bg-cream-deep"
          aria-label="Tutup"
        >
          <X className="h-4 w-4" />
        </button>

        <h3 className="font-serif text-xl font-medium text-charcoal">
          {mode === "checkin"
            ? `Check-in Penghuni Baru${room ? ` (${room.code})` : ""}`
            : `Edit Data ${tenant?.name ?? "Penghuni"}`}
        </h3>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-charcoal mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Dimas Aditya"
              className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">
                No. WhatsApp
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">
                Status / Pekerjaan
              </label>
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="Mahasiswa / Karyawan"
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-charcoal mb-1">
              Kamar
            </label>
            <select
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-terracotta focus:outline-none"
            >
              {tenant && (
                <option value={tenant.roomId}>
                  {tenant.roomId} (Saat ini)
                </option>
              )}
              {availableRooms
                .filter((r) => r.id !== tenant?.roomId)
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.code} — {r.type}
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">
                Tanggal Masuk
              </label>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">
                Kontak Darurat
              </label>
              <input
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="No. HP Orang Tua"
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
              />
            </div>
          </div>

          {mode === "checkin" && (
            <label className="flex items-center gap-2.5 rounded-xl bg-cream-sand px-3.5 py-2.5 text-xs text-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={createInitialInvoice}
                onChange={(e) => setCreateInitialInvoice(e.target.checked)}
                className="h-4 w-4 accent-terracotta rounded"
              />
              <span>
                Sekaligus buat tagihan periode{" "}
                <strong>{formatPeriodLabel(defaultPeriod)}</strong>
              </span>
            </label>
          )}

          {err && <p className="text-xs font-medium text-danger">{err}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-line px-4 py-2.5 text-sm text-charcoal-muted hover:text-charcoal"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-terracotta px-5 py-2.5 text-sm font-semibold text-white shadow-terracotta hover:bg-terracotta-light"
            >
              {mode === "checkin" ? "Simpan & Check-in" : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Add Room Modal ── */
export function AddRoomModal({
  standarPrice,
  premiumPrice,
  onClose,
  onSave,
}: {
  standarPrice: number;
  premiumPrice: number;
  onClose: () => void;
  onSave: (data: {
    code: string;
    floor: number;
    type: RoomType;
    price: number;
    notes: string;
  }) => void;
}) {
  const [code, setCode] = useState("");
  const [floor, setFloor] = useState(1);
  const [type, setType] = useState<RoomType>("Standar");
  const [price, setPrice] = useState(standarPrice);
  const [notes, setNotes] = useState("");

  const handleTypeChange = (next: RoomType) => {
    setType(next);
    setPrice(next === "Premium" ? premiumPrice : standarPrice);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl border border-line bg-cream-warm p-6 shadow-lifted"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-cream-sand text-charcoal hover:bg-cream-deep"
          aria-label="Tutup"
        >
          <X className="h-4 w-4" />
        </button>

        <h3 className="font-serif text-xl font-medium text-charcoal">
          Tambah Kamar Baru
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!code.trim()) return;
            onSave({ code, floor, type, price, notes });
          }}
          className="mt-5 space-y-3.5"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">
                Kode Kamar
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="A7 / B5"
                required
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm uppercase focus:border-terracotta focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">
                Lantai
              </label>
              <select
                value={floor}
                onChange={(e) => setFloor(Number(e.target.value))}
                className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-terracotta focus:outline-none"
              >
                <option value={1}>Lantai 1</option>
                <option value={2}>Lantai 2</option>
                <option value={3}>Lantai 3</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">
                Tipe
              </label>
              <select
                value={type}
                onChange={(e) => handleTypeChange(e.target.value as RoomType)}
                className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm focus:border-terracotta focus:outline-none"
              >
                <option value="Standar">Standar</option>
                <option value="Premium">Premium</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">
                Tarif / bulan
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-charcoal mb-1">
              Catatan (opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Dekat tangga / balkon"
              className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-line px-4 py-2 text-sm text-charcoal-muted"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-terracotta px-5 py-2 text-sm font-semibold text-white"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Edit Extra Fee Modal ── */
export function ExtraFeeModal({
  invoice,
  onClose,
  onSave,
}: {
  invoice: Invoice;
  onClose: () => void;
  onSave: (extraFee: number, extraNote: string) => void;
}) {
  const [fee, setFee] = useState(invoice.extraFee || 0);
  const [note, setNote] = useState(invoice.extraNote || "");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl border border-line bg-cream-warm p-6 shadow-lifted"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-serif text-lg font-medium text-charcoal">
          Biaya Tambahan ({invoice.invoiceNo})
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(fee, note);
          }}
          className="mt-4 space-y-3"
        >
          <div>
            <label className="block text-xs font-medium text-charcoal mb-1">
              Nominal (Rp)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              value={fee}
              onChange={(e) => setFee(Number(e.target.value))}
              className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-terracotta focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal mb-1">
              Keterangan
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Parkir mobil / Denda terlambat"
              className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm focus:border-terracotta focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-line px-4 py-2 text-sm text-charcoal-muted"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-terracotta px-5 py-2 text-sm font-semibold text-white"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
