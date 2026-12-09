import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#101117", panel: "#191c25", violet: "#b39aff", mint: "#8ee5c2" }, boxShadow: { glow: "0 0 70px rgba(179,154,255,.12)" } } },
  plugins: []
};
export default config;