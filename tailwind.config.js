const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: token("bg-primary"),
          surface: token("bg-surface"),
          elevated: token("bg-elevated"),
        },
        fg: {
          primary: token("fg-primary"),
          secondary: token("fg-secondary"),
        },
        accent: {
          primary: token("accent-primary"),
          hover: token("accent-hover"),
          muted: token("accent-muted"),
        },
        border: {
          default: token("border-default"),
          strong: token("border-strong"),
        },
        notice: token("notice"),
        status: {
          success: token("status-success"),
          warning: token("status-warning"),
          danger: token("status-danger"),
          info: token("status-info"),
        },
      },
      borderRadius: {
        card: "28px",
      },
    },
  },
  plugins: [],
};
