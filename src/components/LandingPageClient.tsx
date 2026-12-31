"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  CookingPot,
  Droplets,
  ExternalLink,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Star,
  Wifi,
} from "lucide-react";
import BlurText from "@/components/reactbits/BlurText";
import ClickSpark from "@/components/reactbits/ClickSpark";
import CountUp from "@/components/reactbits/CountUp";
import GlareHover from "@/components/reactbits/GlareHover";
import Magnet from "@/components/reactbits/Magnet";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import Stack from "@/components/reactbits/Stack";
import TiltedCard from "@/components/reactbits/TiltedCard";
import { SiteHeader } from "@/components/SiteHeader";
import { buildWhatsAppLink, formatRupiah } from "@/lib/kos-format";

interface PublicSummary {
  name: string;
  tagline: string;
  address: string;
  whatsapp: string;
  dueDay: number;
  standarPrice: number;
  premiumPrice: number;
  totalRooms: number;
  occupiedRooms: number;
  vacantStandar: number;
  vacantPremium: number;
  pendingCount: number;
}

const DEFAULT_SUMMARY: PublicSummary = {
  name: "Kos Buwatik",
  tagline: "Hunian Nyaman Dekat Kampus",
  address:
    "Jl. Mahakam No.13, Lingkungan Cuking Rw., Mojopanggung, Kec. Giri, Kabupaten Banyuwangi, Jawa Timur 68425",
  whatsapp: "6285172252910",
  dueDay: 10,
  standarPrice: 500000,
  premiumPrice: 850000,
  totalRooms: 10,
  occupiedRooms: 8,
  vacantStandar: 1,
  vacantPremium: 1,
  pendingCount: 0,
};

interface FacilitySpace {
  id: string;
  title: string;
  shortDesc: string;
  details: string[];
  image: string;
  alt: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FACILITY_SPACES: FacilitySpace[] = [
  {
    id: "kamar",
    title: "Kamar Tidur",
    shortDesc: "Nyaman untuk istirahat dan fokus belajar setiap hari.",
    details: [
      "Kasur empuk dengan sprei bersih",
      "Lemari pakaian & meja belajar",
      "Kamar mandi dalam pribadi",
      "Kipas angin (Standar) atau AC (Premium)",
      "WiFi kencang & cermin dinding",
    ],
    image: "/images/kamar.jpg",
    alt: "Interior kamar tidur Kos Buwatik",
    icon: BedDouble,
  },
  {
    id: "km",
    title: "Kamar Mandi Dalam",
    shortDesc: "Bersih, terawat, dan privat di setiap kamar.",
    details: [
      "Kamar mandi dalam untuk privasi penuh",
      "Aliran air bersih lancar",
      "Keran, ember, & perlengkapan dasar",
      "Ventilasi baik tidak lembap",
    ],
    image: "/images/km.jpg",
    alt: "Kamar mandi dalam Kos Buwatik",
    icon: Droplets,
  },
  {
    id: "parkir",
    title: "Area Parkir Berkanopi",
    shortDesc: "Lega untuk motor maupun mobil dengan suasana aman.",
    details: [
      "Parkir luas tertutup kanopi",
      "Muat kendaraan roda dua & roda empat",
      "Area kursi tamu yang nyaman",
      "Akses aman & pengawasan 24 jam",
    ],
    image: "/images/parkir.jpg",
    alt: "Area parkir berkanopi Kos Buwatik",
    icon: Car,
  },
  {
    id: "dapur",
    title: "Dapur Bersama",
    shortDesc: "Lengkapi kebutuhan masak harian tanpa ribet.",
    details: [
      "Kulkas bersama yang rapi",
      "Kompor & peralatan masak dasar",
      "Peralatan makan & area cuci bersih",
      "Menunjang pola hidup hemat anak kos",
    ],
    image: "/images/dapur.jpg",
    alt: "Dapur bersama Kos Buwatik",
    icon: CookingPot,
  },
];

const GOOGLE_MAPS_URL = "https://share.google/yPQdumsoqsZjMj5oV";
const GOOGLE_MAPS_RATING = 4.6;
const GOOGLE_MAPS_REVIEW_COUNT = 9;
const GOOGLE_MAPS_DISTRIBUTION = [
  { stars: 5, count: 8 },
  { stars: 4, count: 0 },
  { stars: 3, count: 0 },
  { stars: 2, count: 0 },
  { stars: 1, count: 1 },
];

interface GoogleReview {
  name: string;
  rating: number;
  timeAgo: string;
  meta: string;
  quote: string;
  ownerReply?: string;
}

const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    name: "M. Ade irawan",
    rating: 5,
    timeAgo: "Seminggu lalu",
    meta: "3 ulasan",
    quote: "tempatnya nyaman untuk sekelas harga segitu",
  },
  {
    name: "Raka Esananda Basofi",
    rating: 5,
    timeAgo: "2 bulan lalu",
    meta: "3 ulasan · 4 foto",
    quote: "Kostnya bersih dan dapurnya sangat luas",
  },
  {
    name: "sego tumpeng",
    rating: 5,
    timeAgo: "2 bulan lalu",
    meta: "1 ulasan",
    quote: "kamar nya cukup luas dan cukup murah untuk kantong mahasiswa",
    ownerReply: "terima kasih kak",
  },
  {
    name: "Moh.Yusril Maqoshidana",
    rating: 5,
    timeAgo: "2 bulan lalu",
    meta: "5 ulasan · 8 foto",
    quote: "Dapurnya ada kulkas",
  },
  {
    name: "Raffly razani",
    rating: 1,
    timeAgo: "Setahun lalu",
    meta: "2 ulasan",
    quote: "Kotor, bau, banyak kecoa nya",
    ownerReply:
      "mohon maaf kak jika kurang bersih, itu karena kakaknya datang tidak sesuai jam janjian dan terlalu malam jadi kami belum sempat membersihkan kamarnya",
  },
];

function RatingStars({
  rating,
  size = "h-4 w-4",
}: {
  rating: number;
  size?: string;
}) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} dari 5 bintang`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < Math.floor(rating);
        const partial = !filled && i < rating;
        return (
          <span key={i} className={`relative inline-block ${size}`}>
            <Star className={`${size} text-charcoal/18 fill-charcoal/10`} />
            {(filled || partial) && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{
                  width: filled ? "100%" : `${Math.round((rating - i) * 100)}%`,
                }}
              >
                <Star className={`${size} text-gold fill-gold`} />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

export function LandingPageClient() {
  const [summary, setSummary] = useState<PublicSummary>(DEFAULT_SUMMARY);
  const [activeFacilityIndex, setActiveFacilityIndex] = useState(0);
  const testiRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/public/summary", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicSummary | null) => {
        if (!cancelled && data && typeof data.totalRooms === "number") {
          setSummary(data);
        }
      })
      .catch(() => {
        // Keep defaults gracefully if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const roomStats = useMemo(
    () => ({
      vacantStandar: summary.vacantStandar,
      vacantPremium: summary.vacantPremium,
      totalVacant: summary.vacantStandar + summary.vacantPremium,
      totalRooms: summary.totalRooms,
      occupiedRooms: summary.occupiedRooms,
    }),
    [summary]
  );

  const stackCards = useMemo(
    () =>
      FACILITY_SPACES.map((space) => (
        <div
          key={space.id}
          className="relative h-full w-full overflow-hidden rounded-2xl bg-charcoal select-none"
        >
          <img
            src={space.image}
            alt={space.alt}
            draggable={false}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/85 via-charcoal/35 to-transparent p-5">
            <p className="font-serif text-xl font-medium text-white">
              {space.title}
            </p>
            <p className="mt-1 text-xs text-cream/85">{space.shortDesc}</p>
          </div>
        </div>
      )),
    []
  );

  const activeFacility = FACILITY_SPACES[activeFacilityIndex] ?? FACILITY_SPACES[0];
  const waGeneral = buildWhatsAppLink(
    summary.whatsapp,
    "Halo, saya tertarik dengan Kos Buwatik. Apakah masih ada kamar kosong?"
  );
  const waStandar = buildWhatsAppLink(
    summary.whatsapp,
    "Halo, saya tertarik kamar Standar Kos Buwatik."
  );
  const waPremium = buildWhatsAppLink(
    summary.whatsapp,
    "Halo, saya tertarik kamar Premium Kos Buwatik."
  );

  const scrollTesti = (dir: -1 | 1) => {
    testiRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <ClickSpark
      sparkColor={["#9E3D00", "#C9963B", "#C25A1A"]}
      sparkSize={10}
      sparkRadius={18}
      sparkCount={7}
      duration={380}
    >
      <div className="min-h-screen bg-cream text-charcoal">
        <SiteHeader />

        {/* ── HERO ── */}
        <section className="relative flex min-h-[100dvh] items-end overflow-hidden bg-charcoal">
          <img
            src="/images/depan.jpg"
            alt="Tampak depan Kos Buwatik"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(28,23,20,0.22) 0%, rgba(28,23,20,0.48) 44%, rgba(24,19,16,0.92) 100%)",
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-14 pt-32 sm:px-8 sm:pb-20">
            <div className="max-w-2xl">
              <h1 className="font-serif text-[2.45rem] font-medium leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl lg:text-[4rem] drop-shadow-[0_2px_18px_rgba(0,0,0,0.35)]">
                <BlurText
                  text="Tempat tinggal yang terasa seperti rumah."
                  trigger="load"
                  delay={35}
                  animateBy="words"
                  direction="bottom"
                  blur={3}
                  distance={14}
                  stepDuration={0.26}
                  animationFrom={{ filter: "blur(3px)", opacity: 0.85, y: 12 }}
                  className="text-white"
                />
              </h1>

              <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-cream/90 sm:text-lg">
                Kamar bersih dengan kamar mandi dalam, WiFi kencang, dan suasana
                tenang dekat kampus di Banyuwangi.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Magnet padding={36} magnetStrength={4} maxOffset={8}>
                  <a
                    href={waGeneral}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-terracotta px-7 py-3.5 text-sm font-semibold text-white shadow-terracotta hover:bg-terracotta-light transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Pesan via WhatsApp
                  </a>
                </Magnet>
                <a
                  href="#harga"
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20 transition-colors"
                >
                  Lihat Kamar &amp; Harga
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Quiet availability & Google Maps rating strip inside hero footer */}
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/20 pt-5 text-sm text-cream/85">
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Star className="h-4 w-4 fill-gold text-gold" />
                <span className="tabular-nums font-semibold text-white">
                  4,6
                </span>
                <span className="tabular-nums">
                  ({GOOGLE_MAPS_REVIEW_COUNT} ulasan Google Maps)
                </span>
              </a>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#7EC488]" />
                <span className="tabular-nums">
                  {roomStats.totalRooms === 0
                    ? "Tanya ketersediaan kamar via WhatsApp"
                    : roomStats.totalVacant > 0
                    ? `${roomStats.totalVacant} kamar siap huni dari ${roomStats.totalRooms}`
                    : `Seluruh ${roomStats.totalRooms} kamar sedang terisi`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-gold" />
                <span>WiFi &amp; kamar mandi dalam</span>
              </div>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <MapPin className="h-4 w-4 text-gold" />
                <span>Mojopanggung, Banyuwangi</span>
              </a>
            </div>
          </div>
        </section>

        {/* ── FASILITAS (Interactive Stack + Editorial List) ── */}
        <section
          id="fasilitas"
          className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28"
        >
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl font-medium tracking-[-0.015em] text-charcoal sm:text-4xl lg:text-[2.75rem] leading-[1.14]">
              Setiap sudut dirancang untuk kenyamanan penghuni.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-charcoal-muted">
              Geser atau klik tumpukan foto untuk melihat langsung kamar tidur,
              kamar mandi dalam, area parkir berkanopi, dan dapur bersama.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="relative h-[340px] w-full max-w-[460px] sm:h-[400px]">
                <Stack
                  cards={stackCards}
                  layout="deck"
                  visible={4}
                  spread={16}
                  depth={0.055}
                  radius={18}
                  frame={6}
                  frameColor="#FFFDF9"
                  shadow
                  tilt={6}
                  sendToBackOnClick
                  autoplay={false}
                  onChange={(index) => setActiveFacilityIndex(index)}
                  className="h-full w-full"
                />
              </div>
              <p className="mt-4 text-xs text-charcoal-subtle">
                Klik atau geser kartu foto untuk melihat ruangan berikutnya
              </p>
            </div>

            <div className="lg:col-span-6 space-y-6">
              {/* Space selector tabs */}
              <div className="flex flex-wrap gap-2 border-b border-line pb-4">
                {FACILITY_SPACES.map((space, idx) => {
                  const Icon = space.icon;
                  const active = idx === activeFacilityIndex;
                  return (
                    <button
                      key={space.id}
                      type="button"
                      onClick={() => setActiveFacilityIndex(idx)}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                        active
                          ? "bg-terracotta text-white shadow-sm"
                          : "bg-cream-sand text-charcoal-muted hover:text-charcoal"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {space.title}
                    </button>
                  );
                })}
              </div>

              <div className="min-h-[210px]">
                <h3 className="font-serif text-2xl font-medium text-charcoal sm:text-3xl">
                  {activeFacility.title}
                </h3>
                <p className="mt-2 text-base text-charcoal-muted">
                  {activeFacility.shortDesc}
                </p>
                <ul className="mt-6 space-y-3">
                  {activeFacility.details.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-charcoal sm:text-[15px]"
                    >
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage">
                        <Check className="h-3 w-3 stroke-[2.5]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ── SPLIT DETAIL KAMAR (TiltedCard) ── */}
        <section id="kamar" className="scroll-mt-24 bg-cream-warm border-y border-line">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-24">
            <div className="lg:col-span-6">
              <div className="mx-auto max-w-[490px]">
                <TiltedCard
                  imageSrc="/images/kamar.jpg"
                  altText="Detail kamar Kos Buwatik"
                  captionText="Kamar Mandi Dalam & WiFi"
                  containerHeight="380px"
                  containerWidth="100%"
                  imageHeight="380px"
                  imageWidth="100%"
                  rotateAmplitude={8}
                  scaleOnHover={1.03}
                  showTooltip={false}
                  displayOverlayContent
                  radius={20}
                  overlayContent={
                    <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-charcoal/78 px-4 py-3 text-white backdrop-blur-md">
                      <p className="font-serif text-base font-medium">
                        Privasi penuh di setiap kamar
                      </p>
                      <p className="text-xs text-cream/80">
                        Kasur, lemari, meja belajar, dan kamar mandi dalam.
                      </p>
                    </div>
                  }
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <h2 className="font-serif text-3xl font-medium tracking-[-0.015em] text-charcoal sm:text-4xl leading-[1.16]">
                Ruang istirahat yang bersih, tenang, dan siap huni.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-charcoal-muted max-w-[54ch]">
                Desain minimalis yang mudah dirawat. Setiap kamar sudah dilengkapi
                perabot dasar dan kamar mandi dalam sehingga Anda tinggal membawa
                barang pribadi.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                {[
                  "Kasur empuk & sprei bersih",
                  "Lemari pakaian",
                  "Meja belajar & kursi",
                  "Kamar mandi dalam",
                  "WiFi kencang",
                  "Kipas angin / AC sesuai tipe",
                ].map((feat) => (
                  <div
                    key={feat}
                    className="flex items-center gap-2.5 text-sm text-charcoal"
                  >
                    <Check className="h-4 w-4 text-sage shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#harga"
                  className="inline-flex items-center gap-2 rounded-full bg-charcoal px-6 py-3 text-sm font-semibold text-white hover:bg-charcoal-soft transition-colors"
                >
                  Lihat Harga Kamar
                  <ArrowRight className="h-4 w-4" />
                </a>
                <span className="text-sm text-charcoal-muted">
                  Listrik token terpisah
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── HARGA / PILIHAN KAMAR (SpotlightCard + GlareHover + CountUp) ── */}
        <section
          id="harga"
          className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <h2 className="font-serif text-3xl font-medium tracking-[-0.015em] text-charcoal sm:text-4xl lg:text-[2.75rem]">
                Pilih kamar sesuai kebutuhan Anda.
              </h2>
              <p className="mt-3 text-base text-charcoal-muted">
                Harga transparan per bulan dengan listrik token terpisah.
                Ketersediaan kamar diperbarui langsung dari panel pengelola.
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2">
            {/* Standar — Best Value */}
            <GlareHover
              width="100%"
              height="100%"
              borderRadius="24px"
              background="transparent"
              borderColor="transparent"
              glareColor="#C9963B"
              glareOpacity={0.18}
              glareSize={260}
              className="rounded-3xl"
            >
              <SpotlightCard
                theme="light"
                spotlightColor="rgba(158, 61, 0, 0.14)"
                borderGlow={0.75}
                className="flex h-full flex-col overflow-hidden rounded-3xl border-2 border-terracotta/85 bg-cream-warm shadow-lifted"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src="/images/kamar.jpg"
                    alt="Kamar Standar Kos Buwatik"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute left-4 top-4 rounded-full bg-terracotta px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
                    Best Value
                  </div>
                  <div className="absolute right-4 top-4 rounded-full bg-cream-warm/95 px-3 py-1 text-xs font-medium text-charcoal backdrop-blur-sm tabular-nums">
                    {roomStats.totalRooms === 0
                      ? "Cek via WA"
                      : roomStats.vacantStandar > 0
                      ? `${roomStats.vacantStandar} tersedia`
                      : "Penuh"}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-7 sm:p-8">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-serif text-2xl font-medium text-charcoal">
                      Standar
                    </h3>
                    <span className="text-xs font-medium text-charcoal-muted">
                      Kipas Angin
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-serif text-4xl font-semibold text-terracotta tabular-nums">
                      <CountUp
                        to={summary.standarPrice}
                        prefix="Rp"
                        separator="."
                        duration={0.9}
                      />
                    </span>
                    <span className="text-sm text-charcoal-muted">/ bulan</span>
                  </div>
                  <p className="mt-1 text-xs text-charcoal-subtle">
                    Listrik token terpisah · Jatuh tempo tgl {summary.dueDay}
                  </p>

                  <ul className="mt-6 flex-1 space-y-2.5 border-t border-line pt-6 text-sm text-charcoal">
                    {[
                      "Kasur, lemari, & meja belajar",
                      "Kamar mandi dalam pribadi",
                      "Kipas angin",
                      "Akses WiFi & dapur bersama",
                    ].map((it) => (
                      <li key={it} className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 text-sage shrink-0" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={waStandar}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-terracotta px-6 py-3.5 text-sm font-semibold text-white hover:bg-terracotta-light transition-colors shadow-terracotta"
                  >
                    Pesan Kamar Standar
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </SpotlightCard>
            </GlareHover>

            {/* Premium */}
            <SpotlightCard
              theme="light"
              spotlightColor="rgba(158, 61, 0, 0.12)"
              borderGlow={0.55}
              className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-cream-warm shadow-soft"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src="/images/kamar.jpg"
                  alt="Kamar Premium Kos Buwatik"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute right-4 top-4 rounded-full bg-cream-warm/95 px-3 py-1 text-xs font-medium text-charcoal backdrop-blur-sm tabular-nums">
                  {roomStats.totalRooms === 0
                    ? "Cek via WA"
                    : roomStats.vacantPremium > 0
                    ? `${roomStats.vacantPremium} tersedia`
                    : "Penuh"}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-7 sm:p-8">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-2xl font-medium text-charcoal">
                    Premium
                  </h3>
                  <span className="text-xs font-medium text-charcoal-muted">
                    Air Conditioner (AC)
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-serif text-4xl font-semibold text-charcoal tabular-nums">
                    <CountUp
                      to={summary.premiumPrice}
                      prefix="Rp"
                      separator="."
                      duration={0.9}
                    />
                  </span>
                  <span className="text-sm text-charcoal-muted">/ bulan</span>
                </div>
                <p className="mt-1 text-xs text-charcoal-subtle">
                  Listrik token terpisah · Jatuh tempo tgl {summary.dueDay}
                </p>

                <ul className="mt-6 flex-1 space-y-2.5 border-t border-line pt-6 text-sm text-charcoal">
                  {[
                    "Kasur, lemari, & meja belajar",
                    "Kamar mandi dalam pribadi",
                    "AC dingin terawat",
                    "Akses WiFi & dapur bersama",
                  ].map((it) => (
                    <li key={it} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-sage shrink-0" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={waPremium}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-3.5 text-sm font-semibold text-white hover:bg-charcoal-soft transition-colors"
                >
                  Pesan Kamar Premium
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </SpotlightCard>
          </div>
          <p className="mt-5 text-center text-xs text-charcoal-subtle">
            Tarif standar mulai {formatRupiah(summary.standarPrice)} / bulan
            · Listrik token dikelola mandiri tiap kamar.
          </p>
        </section>

        {/* ── PANEL PENGELOLA BAND ── */}
        <section className="bg-charcoal text-cream">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
            <SpotlightCard
              theme="dark"
              spotlightColor="rgba(201, 150, 59, 0.22)"
              borderGlow={0.7}
              className="flex flex-col gap-6 rounded-3xl border border-white/12 bg-charcoal-soft p-7 sm:p-10 md:flex-row md:items-center md:justify-between"
            >
              <div className="max-w-xl">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-terracotta/25 text-gold">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-serif text-2xl font-medium tracking-[-0.015em] text-white sm:text-3xl leading-[1.18]">
                  Kelola kamar, tagihan, dan pengingat WhatsApp dari satu panel.
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-cream/75">
                  Khusus pengelola Kos Buwatik: pantau okupansi kamar, catat
                  pembayaran bulanan, kirim pengingat &amp; kuitansi otomatis ke
                  WhatsApp penghuni, serta rekap pemasukan dan pengeluaran.
                </p>
              </div>

              <div className="flex flex-col items-start gap-2.5 md:items-end shrink-0">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-semibold text-charcoal hover:bg-white transition-colors"
                >
                  Buka Panel Pengelola
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="text-xs text-cream/55 tabular-nums">
                  {roomStats.totalRooms === 0
                    ? "Belum ada data kamar"
                    : `${roomStats.occupiedRooms}/${roomStats.totalRooms} kamar sedang terisi`}
                </span>
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* ── TESTIMONI / ULASAN GOOGLE MAPS ── */}
        <section
          id="testimoni"
          className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-serif text-3xl font-medium tracking-[-0.015em] text-charcoal sm:text-4xl">
                Ulasan asli dari Google Maps.
              </h2>
              <p className="mt-3 text-base text-charcoal-muted">
                Dikutip langsung dari profil Google Maps{" "}
                <span className="font-medium text-charcoal">
                  Kos Putra BuWatik
                </span>
                .
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollTesti(-1)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-cream-warm text-charcoal hover:border-terracotta hover:text-terracotta transition-colors"
                aria-label="Ulasan sebelumnya"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTesti(1)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-cream-warm text-charcoal hover:border-terracotta hover:text-terracotta transition-colors"
                aria-label="Ulasan berikutnya"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Google Maps Rating Summary */}
          <SpotlightCard
            theme="light"
            spotlightColor="rgba(201, 150, 59, 0.14)"
            borderGlow={0.55}
            className="mt-8 grid grid-cols-1 gap-6 rounded-3xl border border-line bg-cream-warm p-6 shadow-soft md:grid-cols-12 md:items-center sm:p-7"
          >
            <div className="md:col-span-4 flex items-center gap-5">
              <div className="font-serif text-5xl font-semibold text-charcoal tabular-nums leading-none">
                <CountUp
                  to={GOOGLE_MAPS_RATING}
                  decimals={1}
                  duration={0.8}
                />
              </div>
              <div>
                <RatingStars rating={GOOGLE_MAPS_RATING} size="h-4 w-4" />
                <p className="mt-1.5 text-sm font-medium text-charcoal tabular-nums">
                  {GOOGLE_MAPS_REVIEW_COUNT} ulasan Google Maps
                </p>
                <p className="text-xs text-charcoal-subtle">
                  Kos Putra BuWatik · Banyuwangi
                </p>
              </div>
            </div>

            <div className="md:col-span-5 space-y-1.5">
              {GOOGLE_MAPS_DISTRIBUTION.map((row) => {
                const pct = Math.round(
                  (row.count / GOOGLE_MAPS_REVIEW_COUNT) * 100
                );
                return (
                  <div key={row.stars} className="flex items-center gap-2.5 text-xs">
                    <span className="w-8 font-medium text-charcoal-muted tabular-nums">
                      {row.stars} ★
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-cream-sand">
                      <div
                        className="h-full rounded-full bg-gold transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-5 text-right text-charcoal-subtle tabular-nums">
                      {row.count}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="md:col-span-3 flex md:justify-end">
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-charcoal-soft transition-colors whitespace-nowrap"
              >
                Lihat di Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </SpotlightCard>

          <div
            ref={testiRef}
            className="mt-7 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
          >
            {GOOGLE_REVIEWS.map((r) => (
              <article
                key={r.name}
                className="w-[300px] sm:w-[340px] shrink-0 snap-start rounded-2xl border border-line bg-cream-warm p-6 shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <RatingStars rating={r.rating} size="h-4 w-4" />
                    <span className="text-xs text-charcoal-subtle">
                      {r.timeAgo}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-charcoal">
                    &ldquo;{r.quote}&rdquo;
                  </p>
                  {r.ownerReply && (
                    <div className="mt-3 rounded-xl bg-cream-sand px-3 py-2 text-xs text-charcoal-muted">
                      <span className="font-semibold text-terracotta">
                        Tanggapan pemilik:
                      </span>{" "}
                      {r.ownerReply}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-line pt-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-terracotta-soft font-serif text-sm font-semibold text-terracotta">
                    {r.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-charcoal">
                      {r.name}
                    </p>
                    <p className="text-xs text-charcoal-subtle">
                      Google Maps · {r.meta}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-2 text-xs text-charcoal-subtle">
            Menampilkan 5 ulasan publik yang terlihat di Google Maps (4 ulasan
            lainnya dapat dilihat setelah login di{" "}
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noreferrer"
              className="text-terracotta underline underline-offset-2"
            >
              Google Maps
            </a>
            ).
          </p>
        </section>

        {/* ── FOOTER ── */}
        <footer className="bg-charcoal text-cream/75 border-t border-white/10">
          <div className="mx-auto max-w-6xl px-5 pt-16 pb-28 sm:px-8 lg:pb-16">
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <img
                    src="/images/logo.png"
                    alt="Kos Buwatik"
                    className="h-9 w-auto object-contain"
                  />
                  <span className="font-serif text-lg font-medium text-white">
                    {summary.name}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-cream/65 max-w-[28ch]">
                  {summary.tagline}. Kamar bersih, fasilitas lengkap, dan
                  administrasi pembayaran yang tertata.
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-white">
                  Jelajahi
                </h4>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <a href="#fasilitas" className="hover:text-gold transition-colors">
                      Fasilitas
                    </a>
                  </li>
                  <li>
                    <a href="#kamar" className="hover:text-gold transition-colors">
                      Detail Kamar
                    </a>
                  </li>
                  <li>
                    <a href="#harga" className="hover:text-gold transition-colors">
                      Harga Kamar
                    </a>
                  </li>
                  <li>
                    <a href="#testimoni" className="hover:text-gold transition-colors">
                      Testimoni
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-white">
                  Pengelola
                </h4>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <Link href="/admin" className="hover:text-gold transition-colors">
                      Panel Pengelola Kos
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-white">
                  Kontak
                </h4>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <a
                      href={waGeneral}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 hover:text-gold transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 text-gold" />
                      WhatsApp Pengelola
                    </a>
                  </li>
                  <li className="tabular-nums text-cream/65">
                    +62 851-7225-2910
                  </li>
                  <li>
                    <a
                      href={GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-start gap-2 text-xs leading-relaxed text-cream/65 hover:text-gold transition-colors"
                    >
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                      <span>{summary.address}</span>
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-cream/50 sm:flex-row">
              <p>&copy; 2024&ndash;2026 Kos Buwatik. Hak cipta dilindungi.</p>
              <p>Redesigned with React Bits</p>
            </div>
          </div>
        </footer>

        {/* ── FLOATING WHATSAPP ── */}
        <a
          href={waGeneral}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat WhatsApp Kos Buwatik"
          className="fixed bottom-24 right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lifted transition-transform hover:scale-105 lg:bottom-5 lg:right-5 lg:h-14 lg:w-14"
        >
          <MessageCircle className="h-5 w-5 fill-white stroke-[#25D366] lg:h-6 lg:w-6" />
        </a>
      </div>
    </ClickSpark>
  );
}
