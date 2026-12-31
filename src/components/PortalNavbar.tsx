"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Home, ShieldCheck } from "lucide-react";

interface PortalNavbarProps {
  pendingCount?: number;
  rightSlot?: React.ReactNode;
  showHome?: boolean;
}

export function PortalNavbar({
  pendingCount = 0,
  rightSlot,
  showHome = true,
}: PortalNavbarProps) {
  const brandHref = showHome ? "/" : "/admin";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/75 backdrop-blur-xl">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={brandHref}
              className="flex items-center gap-2.5 text-charcoal hover:opacity-85 transition-opacity shrink-0"
            >
              <img
                src="/images/logo.png"
                alt="Kos Buwatik"
                className="h-8 sm:h-9 w-auto object-contain"
              />
              <span className="font-serif text-base sm:text-lg font-semibold text-terracotta tracking-tight">
                Kos Buwatik
              </span>
            </Link>

            <span className="h-5 w-px bg-line hidden sm:inline-block" />

            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-cream-sand px-3 py-1 text-xs font-medium text-charcoal border border-line">
              <ShieldCheck className="h-3.5 w-3.5 text-terracotta" />
              <span>Panel Pengelola</span>
              {pendingCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-white tabular-nums">
                  {pendingCount}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {rightSlot}
            {showHome && (
              <>
                <Link
                  href="/"
                  className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-line bg-cream-warm px-3 py-1.5 text-sm font-medium text-charcoal-muted hover:text-charcoal hover:border-charcoal/20 transition-colors"
                  title="Kembali ke beranda"
                >
                  <Home className="h-3.5 w-3.5" />
                  <span>Beranda</span>
                </Link>
                <Link
                  href="/"
                  className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-cream-warm text-charcoal-muted hover:text-charcoal"
                  aria-label="Kembali ke beranda"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile floating bottom navbar (hidden when logged into admin) */}
      {showHome && (
        <nav
          aria-label="Navigasi panel pengelola mobile"
          className="fixed inset-x-0 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-4 md:hidden pointer-events-none"
        >
          <div className="pointer-events-auto flex w-full max-w-[260px] items-center justify-between gap-1 rounded-full border border-line/70 bg-white/85 p-1.5 shadow-lifted backdrop-blur-xl">
            <Link
              href="/"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold text-charcoal-muted hover:text-charcoal hover:bg-cream-sand transition-all"
            >
              <Home className="h-4 w-4" />
              <span>Beranda</span>
            </Link>
            <Link
              href="/admin"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-terracotta px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition-all"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Pengelola</span>
              {pendingCount > 0 && (
                <span className="inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-terracotta tabular-nums">
                  {pendingCount}
                </span>
              )}
            </Link>
          </div>
        </nav>
      )}
    </>
  );
}
