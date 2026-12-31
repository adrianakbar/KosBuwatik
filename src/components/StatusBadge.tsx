"use client";

import React from "react";
import {
  COMPLAINT_STATUS_META,
  INVOICE_STATUS_META,
  isInvoiceOverdue,
} from "@/lib/kos-format";
import type { ComplaintStatus, Invoice, RoomStatus } from "@/lib/kos-types";

export function InvoiceBadge({ invoice }: { invoice: Invoice }) {
  const overdue = isInvoiceOverdue(invoice);
  if (overdue && invoice.status === "belum_bayar") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-danger/25 bg-danger-soft px-2.5 py-0.5 text-xs font-medium text-danger whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-danger" />
        Terlambat
      </span>
    );
  }
  const meta = INVOICE_STATUS_META[invoice.status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${meta.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotColor}`} />
      {meta.label}
    </span>
  );
}

export function RoomStatusBadge({ status }: { status: RoomStatus }) {
  const styles: Record<RoomStatus, { label: string; cls: string }> = {
    terisi: {
      label: "Terisi",
      cls: "bg-sage-soft text-sage border-sage/20",
    },
    kosong: {
      label: "Kosong",
      cls: "bg-cream-sand text-charcoal-muted border-charcoal/15",
    },
    perbaikan: {
      label: "Perbaikan",
      cls: "bg-amber-soft text-amber-badge border-amber-badge/20",
    },
  };
  const s = styles[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${s.cls}`}
    >
      {s.label}
    </span>
  );
}

export function ComplaintBadge({ status }: { status: ComplaintStatus }) {
  const meta = COMPLAINT_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}
