import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0f',
        surface: '#12121a',
        panel: '#0f0f18',
        border: '#1e1e2e',
        primary: '#00ff88',
        secondary: '#7c3aed',
        accent: '#ff6b35',
        danger: '#ff2d55',
        warning: '#ffd60a',
        'text-primary': '#e2e8f0',
        'text-muted': '#64748b',
        'text-dim': '#334155',
      },
      fontFamily: {
        heading: ['Orbitron', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        glitch: 'glitch 0.5s infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        scan: 'scan 3s linear infinite',
        typing: 'typing 3s steps(40) forwards',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'slide-right': 'slideRight 0.4s ease-out forwards',
        flicker: 'flicker 4s linear infinite',
      },
      keyframes: {
        glitch: {
          '0%, 100%': { transform: 'translate(0)', clipPath: 'none' },
          '20%': { transform: 'translate(-2px, 1px)' },
          '40%': { transform: 'translate(2px, -1px)' },
          '60%': { transform: 'translate(-1px, 2px)' },
          '80%': { transform: 'translate(1px, -2px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(0,255,136,0.3)' },
          '50%': { boxShadow: '0 0 25px rgba(0,255,136,0.6), 0 0 50px rgba(0,255,136,0.2)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        typing: {
          from: { width: '0' },
          to: { width: '100%' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideRight: {
          from: { opacity: '0', transform: 'translateX(-16px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        flicker: {
          '0%, 95%, 100%': { opacity: '1' },
          '96%': { opacity: '0.8' },
          '97%': { opacity: '1' },
          '98%': { opacity: '0.6' },
          '99%': { opacity: '1' },
        },
      },
      boxShadow: {
        'cipher-sm': '0 0 10px rgba(0,255,136,0.2)',
        cipher: '0 0 20px rgba(0,255,136,0.3)',
        'cipher-lg': '0 0 40px rgba(0,255,136,0.4)',
        'secondary-sm': '0 0 10px rgba(124,58,237,0.3)',
        secondary: '0 0 20px rgba(124,58,237,0.4)',
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(0,255,136,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,136,0.03) 1px, transparent 1px)',
        'scanline': 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
