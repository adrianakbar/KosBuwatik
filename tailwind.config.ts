import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#FAF7F2",
          warm: "#FFFDF9",
          sand: "#F2ECE3",
          deep: "#E8DFD3",
        },
        terracotta: {
          DEFAULT: "#9E3D00",
          light: "#C25A1A",
          dark: "#7C2E00",
          soft: "#F7E7DC",
        },
        charcoal: {
          DEFAULT: "#211E1C",
          soft: "#332E2B",
          muted: "#6B6460",
          subtle: "#8F8782",
        },
        gold: {
          DEFAULT: "#C9963B",
          soft: "#FBF3E2",
        },
        sage: {
          DEFAULT: "#3F7347",
          soft: "#EAF3EB",
        },
        danger: {
          DEFAULT: "#B42318",
          soft: "#FEF3F2",
        },
        amber: {
          badge: "#9A6700",
          soft: "#FEF6E0",
        },
        line: "rgba(33, 30, 28, 0.09)",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(33,30,28,0.04), 0 8px 28px -8px rgba(33,30,28,0.08)",
        lifted: "0 2px 6px rgba(33,30,28,0.05), 0 18px 40px -12px rgba(33,30,28,0.14)",
        terracotta: "0 10px 26px -8px rgba(158,61,0,0.38)",
      },
    },
  },
  plugins: [],
};

export default config;
