import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-montserrat)", "var(--font-arabic)", "system-ui", "sans-serif"],
        arabic: ["var(--font-arabic)", "var(--font-montserrat)", "system-ui", "sans-serif"],
      },
      colors: {
        canvas: "var(--canvas)",
        surface: "var(--surface)",
        tile: "var(--tile)",
        border: "var(--border)",
        "border-active": "var(--border-active)",
        ink: {
          DEFAULT: "var(--ink)",
          hover: "var(--ink-hover)",
          secondary: "var(--ink-secondary)",
          muted: "var(--ink-muted)",
        },
        "dark-band": "var(--dark-band)",
        dot: {
          amber: "#F59E0B",
          blue: "#3B82F6",
          emerald: "#10B981",
          red: "#EF4444",
        },
      },
      borderRadius: {
        lg: "8px",
        xl: "12px",
        "2xl": "16px",
      },
      transitionTimingFunction: {
        attio: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
