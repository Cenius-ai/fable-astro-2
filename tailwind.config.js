/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: 'rgb(var(--tw-surface) / <alpha-value>)',
          muted: 'rgb(var(--tw-surface-muted) / <alpha-value>)',
          raised: 'rgb(var(--tw-surface-raised) / <alpha-value>)',
        },
        fg: {
          DEFAULT: 'rgb(var(--tw-fg) / <alpha-value>)',
          muted: 'rgb(var(--tw-fg-muted) / <alpha-value>)',
          subtle: 'rgb(var(--tw-fg-subtle) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--tw-accent) / <alpha-value>)',
          fg: 'rgb(var(--tw-accent-fg) / <alpha-value>)',
        },
        border: {
          DEFAULT: 'rgb(var(--tw-border) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['"Hanken Grotesk"', 'sans-serif'],
        body: ['"Hanken Grotesk"', 'sans-serif'],
      },
      borderRadius: {
        none: '0',
        sm: '0.25rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
      },
    },
  },
  plugins: [],
};
