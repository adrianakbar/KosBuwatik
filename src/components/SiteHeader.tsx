"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  Home,
  ShieldCheck,
  Star,
  Tag,
} from "lucide-react";
import PillNav from "@/components/reactbits/PillNav";

const NAV_ITEMS = [
  { label: "Fasilitas", href: "#fasilitas" },
  { label: "Kamar", href: "#kamar" },
  { label: "Harga", href: "#harga" },
  { label: "Ulasan", href: "#testimoni" },
  { label: "Pengelola", href: "/admin" },
];

const MOBILE_DOCK_ITEMS = [
  { id: "top", label: "Beranda", href: "#", icon: Home },
  { id: "fasilitas", label: "Fasilitas", href: "#fasilitas", icon: BedDouble },
  { id: "harga", label: "Harga", href: "#harga", icon: Tag },
  { id: "testimoni", label: "Ulasan", href: "#testimoni", icon: Star },
  { id: "admin", label: "Admin", href: "/admin", icon: ShieldCheck },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("top");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      const y = window.scrollY + 220;
      const testiEl = document.getElementById("testimoni");
      const hargaEl = document.getElementById("harga");
      const fasilitasEl = document.getElementById("fasilitas");
      if (testiEl && y >= testiEl.offsetTop) {
        setActiveId("testimoni");
      } else if (hargaEl && y >= hargaEl.offsetTop) {
        setActiveId("harga");
      } else if (fasilitasEl && y >= fasilitasEl.offsetTop) {
        setActiveId("fasilitas");
      } else {
        setActiveId("top");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Desktop floating PillNav from reactbits.dev */}
      <div
        className={`kb-pill-nav fixed inset-x-0 top-0 z-50 hidden lg:flex justify-center px-6 transition-all duration-300 ${
          scrolled ? "pt-3" : "pt-5"
        }`}
      >
        <div
          className={`flex w-full max-w-6xl items-center justify-between rounded-full px-3 py-1.5 transition-all duration-300 ${
            scrolled
              ? "bg-cream/92 backdrop-blur-xl shadow-soft border border-line"
              : "bg-cream/85 backdrop-blur-md border border-white/40"
          }`}
        >
          <Link
            href="/"
            className="flex items-center gap-2.5 pl-2 pr-4 shrink-0"
          >
            <img
              src="/images/logo.png"
              alt="Kos Buwatik"
              className="h-9 w-auto object-contain"
            />
            <span className="font-serif text-lg font-semibold tracking-tight text-terracotta">
              Kos Buwatik
            </span>
          </Link>

          <PillNav
            items={NAV_ITEMS}
            linkComponent={Link}
            theme="light"
            layout="joined"
            size="sm"
            surface="none"
            itemStyle="pill"
            hoverEffect="fill"
            indicator="dot"
            highlightColor="#9E3D00"
            highlightTextColor="#FFFFFF"
            textColor="#211E1C"
            intro={false}
          />
        </div>
      </div>

      {/* Mobile minimal brand pill */}
      <div className="fixed left-4 top-4 z-40 lg:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-cream/90 px-3 py-1.5 shadow-soft backdrop-blur-lg"
        >
          <img
            src="/images/logo.png"
            alt="Kos Buwatik"
            className="h-7 w-auto object-contain"
          />
          <span className="font-serif text-sm font-semibold text-terracotta tracking-tight pr-0.5">
            Kos Buwatik
          </span>
        </Link>
      </div>

      {/* Mobile floating bottom navbar */}
      <nav
        aria-label="Navigasi utama mobile"
        className="fixed inset-x-0 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-3 lg:hidden pointer-events-none"
      >
        <div className="pointer-events-auto flex w-full max-w-[390px] items-center justify-between gap-0.5 rounded-full border border-line bg-cream-warm/94 p-1.5 shadow-lifted backdrop-blur-xl">
          {MOBILE_DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeId === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => {
                  if (item.href.startsWith("#")) {
                    setActiveId(item.id);
                  }
                }}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1.5 py-2 text-[10px] font-semibold transition-all ${
                  active
                    ? "bg-terracotta text-white shadow-sm"
                    : "text-charcoal-muted hover:text-charcoal hover:bg-cream-sand"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span className="leading-none">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
