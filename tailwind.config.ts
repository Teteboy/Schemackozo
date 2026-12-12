/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Logo-derived accent palette
        'electric-blue': '#00E5FF',       // cyan glow — logo wordmark
        'accent-glow': '#0AAFFF',         // glow highlights & borders
        'accent-blue': '#1B6EF3',         // electric blue orb from logo
        'cyber-blue': '#1B6EF3',          // alias for backward compat
        'cyber-red': '#FF2D55',           // chromatic aberration red
        'cyber-green': '#00ff88',
        'cyber-orange': '#ff6b35',
        // Semantic tokens mapped to CSS vars
        'deep-black': 'var(--color-bg-primary)',
        'dark-panel': 'var(--color-bg-secondary)',
        'dark-card': 'var(--color-bg-card)',
        'bg-elevated': 'var(--color-bg-elevated)',
        'dark-border': 'var(--color-border)',
        'silver': 'var(--color-text-secondary)',
        'silver-dim': 'var(--color-text-muted)',
        'navy-dark': 'var(--color-bg-secondary)',
        // Site public (design "Cristal et Réseau", clair)
        azur: { 50: '#F2F8FE', 100: '#E1F0FC', 400: '#38A9F4', 500: '#0888E8', 600: '#0872C8', 700: '#065AA0', 800: '#054A82' },
        encre: { 300: '#A9B4C4', 500: '#5B6B82', 700: '#2B3F5C', 900: '#0B1F3A' },
        nuit: { 800: '#0B1A30', 900: '#06101F' },
        brume: '#F6F8FB',
        trait: { DEFAULT: '#E3E8EF', fort: '#CBD3DF' },
        ciel: '#38BDF8',
        signal: '#D7263D',
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        space: ['Space Grotesk', 'sans-serif'],
        manrope: ['Manrope', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(0, 229, 255, 0.35), 0 0 40px rgba(0, 229, 255, 0.15)',
        'glow-blue-sm': '0 0 10px rgba(0, 229, 255, 0.4)',
        'glow-shadow': '0 0 32px rgba(0, 229, 255, 0.18)',
        'glow-card': '0 0 20px rgba(0, 229, 255, 0.12)',
        'glow-red': '0 0 20px rgba(255, 45, 85, 0.3)',
        'glow-green': '0 0 20px rgba(0, 255, 136, 0.3)',
        'card-dark': '0 4px 24px rgba(0, 0, 0, 0.6)',
        'n1': '0 1px 2px rgba(11,31,58,.06)',
        'n2': '0 8px 24px rgba(11,31,58,.08)',
        'n3': '0 24px 48px rgba(11,31,58,.12)',
        'pricing-featured': '0 0 40px rgba(0, 229, 255, 0.25)',
      },
      backgroundImage: {
        'gradient-cyber': 'linear-gradient(135deg, #00E5FF 0%, #1B6EF3 50%, #0A1628 100%)',
        'gradient-dark': 'linear-gradient(180deg, #000000 0%, #0A1628 100%)',
        'gradient-card': 'linear-gradient(135deg, #0D1B2E 0%, #102038 100%)',
        'gradient-cta': 'linear-gradient(135deg, #000000, #0A1628, #0D2040)',
        'gradient-featured': 'linear-gradient(135deg, #0A2A6E, #1B6EF3)',
        'orb-blue': 'radial-gradient(circle, #1B6EF3 0%, #00E5FF 30%, transparent 70%)',
        'circuit-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2300E5FF' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E\")",
      },
      animation: {
        'glow-pulse': 'glowPulse 2.5s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'slide-up': 'slideUp 0.6s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'fade-up': 'fadeUp 0.7s ease-out forwards',
        'marquee': 'marquee 30s linear infinite',
        'circuit-flow': 'circuitFlow 3s ease-in-out infinite',
        'scan-line': 'scanLine 4s linear infinite',
        'spin-slow': 'spin 20s linear infinite',
        'spin-slow-r': 'spin-reverse 30s linear infinite',
        'pulse-ring': 'pulseRing 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        'spin-reverse': {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '50%': { opacity: '0.5' },
          '100%': { transform: 'scale(1.2)', opacity: '0' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 229, 255, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(0, 229, 255, 0.6), 0 0 80px rgba(0, 229, 255, 0.2)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        circuitFlow: {
          '0%': { opacity: '0.3', strokeDashoffset: '100' },
          '50%': { opacity: '1', strokeDashoffset: '0' },
          '100%': { opacity: '0.3', strokeDashoffset: '-100' },
        },
        scanLine: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
    },
  },
  plugins: [],
};
