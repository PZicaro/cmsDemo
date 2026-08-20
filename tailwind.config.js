import tailwindAnimate from "tailwindcss-animate";

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary:    "#5B5BD6",
        sidebar:    "#F4F4F5",
        background: "#FFFFFF",
        surface:    "#FAFAFA",
        dark:       "#18181B",
        danger:     "#E5484D",
        success:    "#30A46C",
        warning:    "#F1A10D",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        nobel: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [tailwindAnimate],
};