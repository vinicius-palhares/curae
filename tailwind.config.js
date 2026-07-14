import tailwindcssAnimate from 'tailwindcss-animate'

/**
 * Tailwind bridge para o design system Astryx.
 * As cores/raios/tipografia apontam para os CSS custom properties dos
 * tokens do Astryx (ver `npx astryx docs tokens`), então classes utilitárias
 * como `bg-card` / `text-muted-foreground` / `border` já herdam o tema.
 *
 * Obs.: os tokens do Astryx são cores completas (não canais HSL), então
 * NÃO usar modificador de opacidade do Tailwind neles (ex: `bg-primary/10`).
 * Para versões suaves, usar os tokens `*-muted` / `background-*` do Astryx.
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
      screens: { '2xl': '1280px' },
    },
    extend: {
      colors: {
        border: 'var(--color-border)',
        'border-emphasized': 'var(--color-border-emphasized)',
        input: 'var(--color-border-emphasized)',
        ring: 'var(--color-accent)',
        background: 'var(--color-background-body)',
        surface: 'var(--color-background-surface)',
        foreground: 'var(--color-text-primary)',
        primary: {
          DEFAULT: 'var(--color-accent)',
          foreground: 'var(--color-on-accent)',
        },
        secondary: {
          DEFAULT: 'var(--color-background-muted)',
          foreground: 'var(--color-text-primary)',
        },
        muted: {
          DEFAULT: 'var(--color-background-muted)',
          foreground: 'var(--color-text-secondary)',
        },
        accent: {
          DEFAULT: 'var(--color-background-blue)',
          foreground: 'var(--color-text-blue)',
        },
        card: {
          DEFAULT: 'var(--color-background-card)',
          foreground: 'var(--color-text-primary)',
        },
        popover: {
          DEFAULT: 'var(--color-background-popover)',
          foreground: 'var(--color-text-primary)',
        },
        destructive: {
          DEFAULT: 'var(--color-error)',
          foreground: 'var(--color-on-error)',
        },
        success: {
          DEFAULT: 'var(--color-success)',
          foreground: 'var(--color-on-success)',
        },
        skeleton: 'var(--color-skeleton)',
      },
      borderRadius: {
        sm: 'var(--radius-inner)',
        md: 'var(--radius-element)',
        lg: 'var(--radius-container)',
        xl: 'var(--radius-page)',
      },
      fontFamily: {
        sans: [
          'var(--font-family-body)',
          'system-ui',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [tailwindcssAnimate],
}
