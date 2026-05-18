import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#dae6ff",
          200: "#b9ccff",
          300: "#8ea7ff",
          400: "#5d7bff",
          500: "#3b56f0",
          600: "#2a3dd2",
          700: "#2230a8",
          800: "#1f2b86",
          900: "#1d2a6a"
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"]
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
        "hero-glow":
          "radial-gradient(circle at 20% 20%, rgba(59,86,240,0.35), transparent 50%), radial-gradient(circle at 80% 60%, rgba(168,85,247,0.30), transparent 50%)"
      }
    }
  },
  plugins: []
};
export default config;
