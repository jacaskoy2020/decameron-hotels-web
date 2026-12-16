/** @type {import("tailwindcss").Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        decameron: {
          navy: "#003B73",
          blue: "#005DAA",
          sky: "#0095D9",
          gold: "#F58220",
          sun: "#FDB913",
          sand: "#FFF7EB",
        },
      },
    },
  },
  plugins: [],
};
