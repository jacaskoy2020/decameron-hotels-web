/** @type {import("tailwindcss").Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        decameron: {
          navy: "#0f2b46",
          blue: "#1d4e78",
          gold: "#d99b26",
          sand: "#fef3c7",
        },
      },
    },
  },
  plugins: [],
};
