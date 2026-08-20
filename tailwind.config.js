import tailwindAnimate from "tailwindcss-animate";

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary:    "#F58223",
        sidebar:    "#EEF3F9",
        background: "#FFFFFF",
        surface:    "#F7F9FC",
        dark:       "#0A2C5C",
        danger:     "#E5484D",
        success:    "#30A46C",
        warning:    "#F1A10D",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
        nobel: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [tailwindAnimate],
};