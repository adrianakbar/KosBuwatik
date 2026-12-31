"use client";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Fasilitas", href: "#facilities" },
  { name: "Testimoni", href: "#testimonials" },
  { name: "Harga", href: "#pricing" },
];

export function FloatingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-surface-cream/90 backdrop-blur-lg border-b border-outline-variant/20 shadow-md"
          : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-5 md:px-20 h-16 md:h-20">
        <a href="#" className="flex items-center gap-2.5">
          <img
            src="/assets/Logo kos.png"
            alt="Kos Buwatik"
            className="h-9 md:h-10 w-auto"
          />
          <span className="font-display text-lg md:text-xl font-bold text-primary tracking-tight">
            Kos Buwatik
          </span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="font-inter text-[16px] text-secondary hover:text-primary transition-colors"
            >
              {item.name}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://wa.me/6285172252910"
            className="hidden md:inline-flex bg-primary text-on-primary px-6 py-2.5 rounded-lg font-inter font-semibold hover:bg-terracotta-deep transition-all active:scale-95 items-center gap-2 shadow-lg shadow-primary/25"
          >
            <span className="material-symbols-outlined text-base">call</span>
            Hubungi Kami
          </a>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg text-secondary hover:bg-outline-variant/30 transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">
              {menuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden px-5 pb-5 flex flex-col gap-3 bg-surface-cream/95 backdrop-blur-lg border-b border-outline-variant/20">
          {navItems.map((item) => (
            <a
              key={item.name}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="font-inter text-secondary hover:text-primary py-2 transition-colors"
            >
              {item.name}
            </a>
          ))}
          <a
            href="https://wa.me/6285172252910"
            className="bg-primary text-on-primary text-center px-4 py-3 rounded-lg font-inter font-semibold"
          >
            Hubungi Kami
          </a>
        </div>
      )}
    </nav>
  );
}
