import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Palette Luno-style
        sidebar: {
          bg:      '#1a1f2e',
          hover:   '#252b3b',
          active:  '#2a3147',
          border:  '#252b3b',
          text:    '#a0aec0',
          label:   '#4a5568',
        },
        surface: {
          DEFAULT: '#1e2433',
          raised:  '#242a3a',
          border:  '#2d3548',
        },
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        luno: {
          'primary':           '#6366f1',   // indigo-500
          'primary-content':   '#ffffff',
          'secondary':         '#8b5cf6',   // violet-500
          'secondary-content': '#ffffff',
          'accent':            '#06b6d4',   // cyan-500
          'accent-content':    '#ffffff',
          'neutral':           '#1a1f2e',
          'neutral-content':   '#a0aec0',
          'base-100':          '#1e2433',   // cards
          'base-200':          '#181d2b',   // fond principal
          'base-300':          '#141824',   // fond profond
          'base-content':      '#e2e8f0',
          'info':              '#3b82f6',
          'info-content':      '#ffffff',
          'success':           '#22c55e',
          'success-content':   '#ffffff',
          'warning':           '#f59e0b',
          'warning-content':   '#ffffff',
          'error':             '#ef4444',
          'error-content':     '#ffffff',
        },
      },
    ],
    defaultTheme: 'luno',
  },
};
