import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17211f",
        leaf: "#19745d",
        mint: "#e8f5ef",
        saffron: "#f2a93b",
      },
      boxShadow: {
        soft: "0 18px 45px rgba(23, 33, 31, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
