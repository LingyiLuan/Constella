/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Constella color palette
        space: {
          900: '#000000',
          800: '#0B0C10',
          700: '#0F172A',
          600: '#1E293B',
        },
        // Tech stack colors
        tech: {
          backend: '#00D9FF',    // Cyan - Backend/Cloud
          ai: '#A855F7',         // Purple - AI/Data
          frontend: '#F59E0B',   // Amber - Frontend/UI
          leadership: '#E2E8F0', // Silver - Leadership
        },
        // Signal colors
        signal: {
          open: '#22C55E',       // Green - OPEN_PROTOCOL
          beta: '#EAB308',       // Yellow - BETA_MODE
          uplink: '#A855F7',     // Purple - UPLINK
        },
        // Glass effects
        glass: {
          bg: 'rgba(15, 23, 42, 0.6)',
          border: 'rgba(139, 92, 246, 0.5)',
          glow: 'rgba(139, 92, 246, 0.2)',
        },
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'scanline': 'scanline 4s linear infinite',
        'glitch': 'glitch 0.2s ease-in-out',
        'ripple': 'ripple 3s ease-out forwards',
        'beacon-pulse': 'beacon-pulse 2s ease-in-out infinite',
        'beacon-core': 'beacon-core 1.5s ease-in-out infinite',
        'slide-in': 'slide-in 0.3s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(139, 92, 246, 0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(139, 92, 246, 0.4)' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        glitch: {
          '0%': { transform: 'translate(0)', opacity: '0' },
          '20%': { transform: 'translate(-2px, 2px)', opacity: '0.8' },
          '40%': { transform: 'translate(2px, -2px)', opacity: '0.9' },
          '60%': { transform: 'translate(-1px, 1px)', opacity: '0.8' },
          '80%': { transform: 'translate(1px, -1px)', opacity: '0.9' },
          '100%': { transform: 'translate(0)', opacity: '1' },
        },
        ripple: {
          '0%': { transform: 'scale(1)', opacity: '0.6' },
          '100%': { transform: 'scale(4)', opacity: '0' },
        },
        'beacon-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.3' },
          '50%': { transform: 'scale(1.5)', opacity: '0' },
        },
        'beacon-core': {
          '0%, 100%': { opacity: '0.6', transform: 'translate(-50%, -50%) scale(1)' },
          '50%': { opacity: '1', transform: 'translate(-50%, -50%) scale(1.2)' },
        },
        'slide-in': {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
