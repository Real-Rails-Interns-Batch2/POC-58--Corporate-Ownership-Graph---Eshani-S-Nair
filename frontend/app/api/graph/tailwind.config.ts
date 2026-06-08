/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "obsidian": {
          DEFAULT: "#030712",
          black: "#030712",
        },
        "navy-deep": "#0B1117",
        "cyan": "#38BDF8",
        "indigo": "#818CF8",
        "slate": {
          800: "#1F2937",
        },
      },
      backgroundColor: {
        "obsidian-black": "#030712",
        "deep-navy": "#0B1117",
      },
      textColor: {
        "cyan": "#38BDF8",
        "indigo": "#818CF8",
      },
    },
  },
  plugins: [],
};
