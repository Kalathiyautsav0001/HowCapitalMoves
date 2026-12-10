import type { Config } from 'tailwindcss'
import typography from '@tailwindcss/typography'

/**
 * Every surface colour is a CSS variable (see app/globals.css) so light/dark
 * swap with a single `.dark` class set by next-themes — no duplicated classes.
 */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: token('paper'),
        card: token('card'),
        line: token('line'),
        ink: token('ink'),
        muted: token('muted'),
        subtle: token('subtle'),
        // Brand accents. `gain`/`loss` are the raw brand fills (bars, dots, pills);
        // `gain-ink`/`loss-ink` are contrast-safe text tones for each theme.
        gain: '#00C805',
        loss: '#FF3B30',
        'gain-ink': token('gain-ink'),
        'loss-ink': token('loss-ink'),
        navy: { DEFAULT: '#0B132B', card: '#131E3A', line: '#1F2E54' },
      },
      fontFamily: {
        serif: ['var(--font-lora)', 'Georgia', 'Cambria', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      maxWidth: {
        article: '720px',
        site: '1240px',
      },
      lineHeight: {
        reading: '1.75',
      },
      typography: () => ({
        editorial: {
          css: {
            '--tw-prose-body': 'rgb(var(--ink) / 0.88)',
            '--tw-prose-headings': 'rgb(var(--ink))',
            '--tw-prose-lead': 'rgb(var(--muted))',
            '--tw-prose-links': 'rgb(var(--ink))',
            '--tw-prose-bold': 'rgb(var(--ink))',
            '--tw-prose-counters': 'rgb(var(--subtle))',
            '--tw-prose-bullets': 'rgb(var(--subtle))',
            '--tw-prose-hr': 'rgb(var(--line))',
            '--tw-prose-quotes': 'rgb(var(--ink))',
            '--tw-prose-quote-borders': '#00C805',
            '--tw-prose-captions': 'rgb(var(--subtle))',
            '--tw-prose-code': 'rgb(var(--ink))',
            '--tw-prose-th-borders': 'rgb(var(--line))',
            '--tw-prose-td-borders': 'rgb(var(--line))',
          },
        },
      }),
    },
  },
  plugins: [typography],
}

export default config
