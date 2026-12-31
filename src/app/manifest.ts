import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kos Buwatik — Hunian & Pengelola Kos",
    short_name: "Kos Buwatik",
    description:
      "Hunian nyaman di Mojopanggung, Banyuwangi dan panel manajemen pengelola Kos Buwatik.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FAF7F2",
    theme_color: "#FAF7F2",
    lang: "id",
    categories: ["business", "lifestyle"],
    icons: [
      {
        src: "/images/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/images/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/images/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcuts: [
      {
        name: "Panel Pengelola",
        short_name: "Pengelola",
        description: "Buka dashboard pengelola Kos Buwatik",
        url: "/admin",
        icons: [{ src: "/images/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
