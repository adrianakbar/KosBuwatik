import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel Pengelola — Kos Buwatik",
  description: "Kelola kamar, penghuni, verifikasi pembayaran, dan laporan keuangan Kos Buwatik.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  const allowDemoReset =
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_DEMO_RESET === "true";
  return <AdminDashboardClient allowDemoReset={allowDemoReset} />;
}
