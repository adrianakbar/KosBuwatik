"use client";
import { Spotlight } from "./Spotlight";
import { Meteors } from "./Meteors";

export function HeroSection() {
  return (
    <section className="relative h-[90vh] min-h-[600px] w-full flex items-center overflow-hidden bg-charcoal-text">
      {/* Aceternity-style effects */}
      <Spotlight
        className="-top-40 left-0 md:left-60 md:-top-20"
        fill="#9e3d00"
      />
      <Meteors number={30} />

      {/* Background image with overlay */}
      <div className="absolute inset-0 z-0">
        <div
          className="w-full h-full bg-cover bg-center"
          style={{ backgroundImage: "url('/assets/Depan.jpg')" }}
        />
        <div className="absolute inset-0 bg-black/50" />
        {/* Aceternity-style gradient glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-charcoal-text" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 md:px-20">
        <div className="max-w-2xl">
          <p className="text-primary-fixed-dim font-inter text-sm md:text-base uppercase tracking-[0.2em] mb-4">
            ✦ Hunian Premium Eksklusif
          </p>
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Hunian Eksklusif,{" "}
            <span className="text-primary-fixed-dim">Kenyamanan</span> Seperti
            di Rumah
          </h1>
          <p className="font-inter text-lg md:text-xl text-white/80 mb-8 max-w-xl leading-relaxed">
            Kos Buwatik menawarkan kamar premium, fasilitas lengkap, dan lokasi
            strategis dekat kampus. Temukan kenyamanan maksimal Anda hari ini.
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href="#pricing"
              className="inline-flex items-center gap-2 bg-primary text-on-primary px-8 py-4 rounded-lg font-inter font-semibold text-lg hover:bg-terracotta-deep transition-all shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 active:scale-95"
            >
              Pesan Sekarang
              <span className="material-symbols-outlined">arrow_forward</span>
            </a>
            <a
              href="#facilities"
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/30 text-white px-8 py-4 rounded-lg font-inter font-semibold text-lg hover:bg-white/20 transition-all"
            >
              <span className="material-symbols-outlined">photo_library</span>
              Lihat Galeri
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
