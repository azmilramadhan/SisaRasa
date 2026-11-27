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
        background: "#FAF9F6",
        foreground: "#111827",
        surface: "#FFFFFF",
        border: "#E5E7EB",
        muted: "#6B7280",
        forest: {
          DEFAULT: "#0F5132",
          hover: "#0B3D26",
          light: "#E7F3ED",
        },
        terracotta: {
          DEFAULT: "#D95D39",
          hover: "#B84A29",
          light: "#FDF2EF",
        },
        warning: {
          DEFAULT: "#D97706",
          light: "#FEF3C7",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
