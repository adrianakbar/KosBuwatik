"use client";

const facilities = [
  {
    icon: "king_bed",
    title: "Kamar Nyaman",
    items: [
      "AC / Kipas Angin",
      "Lemari Pakaian Luas",
      "Meja Belajar Ergonomis",
      "Kamar Mandi Dalam",
    ],
  },
  {
    icon: "deck",
    title: "Fasilitas Umum",
    items: [
      "Dapur Bersama Modern",
      "Wifi High-Speed",
      "CCTV 24 Jam & Security",
      "Tempat Sampah & Kebersihan",
    ],
  },
  {
    icon: "garage",
    title: "Parkir Luas",
    desc: "Area parkir tertutup yang aman dan terpantau kamera keamanan.",
    items: ["Aman untuk Motor & Mobil", "Ada Kanopi & Kursi Tamu"],
  },
];

export function FacilitiesSection() {
  return (
    <section
      className="py-20 max-w-7xl mx-auto px-5 md:px-20"
      id="facilities"
    >
      <div className="text-center mb-12 max-w-xl mx-auto">
        <span className="text-primary font-inter text-sm uppercase tracking-[0.2em] block mb-2">
          ✦ The Experience
        </span>
        <h2 className="font-display text-3xl md:text-4xl font-semibold mb-4">
          Fasilitas yang Memanjakan
        </h2>
        <div className="w-16 h-1 bg-primary mx-auto rounded-full" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {facilities.map((f, i) => (
          <div
            key={i}
            className="group bg-surface-container-lowest p-8 rounded-xl shadow-sm hover:shadow-xl transition-all duration-500 border border-outline-variant/30 hover:border-primary/20 hover:-translate-y-1"
          >
            <div className="w-14 h-14 bg-secondary-container rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-on-primary transition-all duration-300">
              <span className="material-symbols-outlined text-3xl">
                {f.icon}
              </span>
            </div>
            <h3 className="font-display text-xl font-semibold mb-4">
              {f.title}
            </h3>
            {f.desc && (
              <p className="font-inter text-on-surface-variant mb-4">
                {f.desc}
              </p>
            )}
            <ul className="space-y-3 font-inter text-on-surface-variant">
              {f.items.map((item, j) => (
                <li key={j} className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-sm">
                    check_circle
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
