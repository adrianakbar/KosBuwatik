"use client";

const testimonials = [
  {
    text: "\"Suasana di Kos Buwatik sangat tenang, sangat membantu saya untuk fokus belajar. Fasilitas dapurnya juga sangat lengkap dan bersih.\"",
    name: "Wildan",
    role: "Mahasiswa",
    img: "/assets/Testimoni1.png",
  },
  {
    text: "\"Kamar Premiere-nya sangat sejuk dan nyaman. Lokasi yang strategis membuat perjalanan ke kantor jadi sangat singkat.\"",
    name: "Zainun",
    role: "Karyawan",
    img: "/assets/Testimoni2.jpeg",
  },
  {
    text: "\"Sangat suka dengan desain interiornya yang minimalis. Pencahayaan di kamar sangat bagus untuk belajar dan istirahat.\"",
    name: "Mikail",
    role: "Mahasiswa",
    img: "/assets/Testimoni3.jpeg",
  },
];

export function TestimonialsSection() {
  return (
    <section className="bg-surface-container py-20" id="testimonials">
      <div className="max-w-7xl mx-auto px-5 md:px-20">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div className="max-w-xl">
            <span className="text-primary font-inter text-sm uppercase tracking-[0.2em] block mb-2">
              ✦ Testimonials
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-semibold">
              Kata Mereka Tentang Kami
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="bg-surface-container-lowest p-8 rounded-xl shadow-sm hover:shadow-lg transition-all hover:-translate-y-1"
            >
              <div className="flex text-availability-gold mb-4">
                {[...Array(5)].map((_, j) => (
                  <span
                    key={j}
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                ))}
              </div>
              <p className="font-inter text-on-surface-variant italic mb-6 leading-relaxed">
                {t.text}
              </p>
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-full bg-cover bg-center ring-2 ring-primary-fixed-dim"
                  style={{ backgroundImage: `url('${t.img}')` }}
                />
                <div>
                  <p className="font-display text-base font-semibold">
                    {t.name}
                  </p>
                  <p className="font-inter text-xs text-on-surface-variant">
                    {t.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
