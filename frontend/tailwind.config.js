/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        linkora: {
          bg: {
            deepest: '#07090E',
            primary: '#0B0E17',
            secondary: '#111625',
            surface: '#181F38',
            surfaceHover: '#202949',
            card: '#151C30',
            active: '#273256',
          },
          accent: {
            DEFAULT: '#7C3AED',
            light: '#9333EA',
            neon: '#A855F7',
            electric: '#8B5CF6',
            fuchsia: '#C026D3',
            cyan: '#06B6D4',
            amber: '#F59E0B',
            emerald: '#10B981',
            rose: '#F43F5E',
          },
          border: {
            subtle: 'rgba(255, 255, 255, 0.08)',
            medium: 'rgba(255, 255, 255, 0.14)',
            glow: 'rgba(139, 92, 246, 0.4)',
          },
          text: {
            primary: '#F8FAFC',
            secondary: '#94A3B8',
            muted: '#64748B',
            dim: '#475569',
          }
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 10px rgba(124, 58, 237, 0.3)' },
          '100%': { boxShadow: '0 0 25px rgba(168, 85, 247, 0.7)' },
        }
      }
    },
  },
  plugins: [],
}
