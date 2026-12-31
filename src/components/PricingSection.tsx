"use client";

export function PricingSection() {
  return (
    <section className="py-20 max-w-7xl mx-auto px-5 md:px-20" id="pricing">
      <div className="text-center mb-12">
        <span className="text-primary font-inter text-sm uppercase tracking-[0.2em] block mb-2">
          ✦ Our Plans
        </span>
        <h2 className="font-display text-3xl md:text-4xl font-semibold mb-4">
          Harga Terjangkau untuk Kenyamanan Premium
        </h2>
        <div className="w-16 h-1 bg-primary mx-auto rounded-full" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Standar */}
        <div className="relative bg-surface-container-lowest p-8 rounded-xl border border-outline-variant shadow-lg hover:shadow-xl transition-all flex flex-col">
          <div className="mb-4">
            <h3 className="font-display text-3xl font-bold mb-2">
              Kamar Standar
            </h3>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-primary text-3xl font-bold">
                Rp 500.000
              </span>
              <span className="text-on-surface-variant font-inter">
                /bulan
              </span>
            </div>
          </div>
          <div className="flex-grow space-y-4 mb-6">
            {[
              ["toys", "Sistem Kipas Angin"],
              ["bed", "Kasur Single Standard"],
              ["wifi", "Wifi Akses 24 Jam"],
              ["check", "Perabotan Dasar (Meja, Lemari)"],
              ["door_front", "Kamar Mandi Dalam"],
            ].map(([icon, label], i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="material-symbols-outlined text-sage-success">
                  {icon}
                </span>
                <span className="font-inter">{label}</span>
              </div>
            ))}
          </div>
          <a
            href="https://wa.me/6285172252910?text=Permisi%20apakah%20kamar%20standar%20masih%20tersedia%3F"
            className="w-full py-4 rounded-lg font-inter font-semibold border-2 border-primary text-primary hover:bg-primary/5 transition-all text-center block"
          >
            Booking Sekarang
          </a>
        </div>

        {/* Premiere */}
        <div className="relative bg-surface-container-lowest p-8 rounded-xl border-2 border-primary shadow-2xl shadow-primary/10 transition-all flex flex-col scale-105">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-on-primary px-6 py-1 rounded-full font-inter text-xs uppercase tracking-wider shadow-lg">
            Best Value
          </div>
          <div className="mb-4">
            <h3 className="font-display text-3xl font-bold mb-2">
              Kamar Premiere
            </h3>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-primary text-3xl font-bold">
                Rp 850.000
              </span>
              <span className="text-on-surface-variant font-inter">
                /bulan
              </span>
            </div>
          </div>
          <div className="flex-grow space-y-4 mb-6">
            {[
              ["ac_unit", "Air Conditioning (AC)"],
              ["bed", "Spring Bed Berkualitas"],
              ["bolt", "Sirkulasi Udara Maksimal"],
              ["check", "Premium Furnishing"],
              ["verified_user", "Prioritas Support"],
            ].map(([icon, label], i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="material-symbols-outlined text-sage-success">
                  {icon}
                </span>
                <span className="font-inter">
                  {label}
                </span>
              </div>
            ))}
          </div>
          <a
            href="https://wa.me/6285172252910?text=Permisi%20apakah%20kamar%20premiere%20masih%20tersedia%3F"
            className="w-full py-4 rounded-lg font-inter font-semibold bg-primary text-on-primary hover:bg-terracotta-deep transition-all shadow-xl shadow-primary/20 text-center block"
          >
            Booking Sekarang
          </a>
        </div>
      </div>
    </section>
  );
}
