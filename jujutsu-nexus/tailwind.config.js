/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nexus: {
          black: '#020408',
          dark: '#040c14',
          panel: '#060f1a',
          border: '#0a1f35',
          cyan: '#00d4ff',
          blue: '#0066ff',
          purple: '#7c3aed',
          red: '#ff0040',
          gold: '#ffaa00',
          green: '#00ff88',
          white: '#e0f0ff',
        }
      },
      fontFamily: {
        display: ['"Orbitron"', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'monospace'],
        body: ['"Exo 2"', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 2s linear infinite',
        'rotate-slow': 'spin 8s linear infinite',
        'flicker': 'flicker 0.15s infinite',
        'energy-flow': 'energyFlow 1.5s ease-in-out infinite',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' }
        },
        flicker: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.85 }
        },
        energyFlow: {
          '0%, 100%': { strokeDashoffset: 0 },
          '50%': { strokeDashoffset: 20 }
        }
      }
    }
  },
  plugins: []
}
