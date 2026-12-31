import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { PwaRegister } from "@/components/PwaRegister";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://kosbuwatik.adrianakbar.my.id";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Kos Buwatik — Hunian Nyaman di Mojopanggung, Banyuwangi",
  description:
    "Kos Putra Buwatik di Mojopanggung, Banyuwangi: kamar bersih, kamar mandi dalam, WiFi kencang, parkir berkanopi, dan pengelolaan penghuni yang rapi.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "Kos Buwatik",
    title: "Kos Buwatik — Hunian Nyaman di Mojopanggung, Banyuwangi",
    description:
      "Kamar bersih, kamar mandi dalam, WiFi kencang, dan lokasi strategis di Mojopanggung, Kec. Giri, Banyuwangi.",
    images: [
      {
        url: "/images/depan.jpg",
        alt: "Tampak depan Kos Buwatik Banyuwangi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kos Buwatik — Hunian Nyaman di Mojopanggung, Banyuwangi",
    description:
      "Kamar bersih, kamar mandi dalam, WiFi kencang, dan lokasi strategis di Mojopanggung, Banyuwangi.",
    images: ["/images/depan.jpg"],
  },
  appleWebApp: {
    capable: true,
    title: "Kos Buwatik",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/images/favicon.ico", sizes: "any" },
      { url: "/images/favicon-32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: "/images/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${playfair.variable} ${jakarta.variable} scroll-smooth`}
    >
      <body className="bg-white text-charcoal font-sans antialiased overflow-x-hidden selection:bg-terracotta-soft selection:text-terracotta-dark">
        {children}
        <div
          aria-hidden="true"
          className="fixed inset-x-0 bottom-0 z-40 h-[env(safe-area-inset-bottom)] bg-white pointer-events-none lg:hidden"
        />
        <PwaRegister />
      </body>
    </html>
  );
}
