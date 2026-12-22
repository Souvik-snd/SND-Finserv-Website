import type { Config } from "tailwindcss";
export default {
  corePlugins: { preflight: false },
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: {
      navy: { DEFAULT: "#0b1727", deep: "#071b35" },
      gold: { DEFAULT: "#e9bd4c", dark: "#a47b1e", tint: "#fbf7e9" },
      mist: "#f6f8fb", line: "#e5eaf0",
    },
    fontFamily: { sans: ["var(--font-manrope)", "sans-serif"], alt: ["var(--font-dm)", "sans-serif"] },
  } },
} satisfies Config;
