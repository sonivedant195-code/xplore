/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: '#5B0A1E',
          deep: '#3D0513',
          soft: '#7A142D',
          glow: '#961C3A',
        },
        cream: {
          DEFAULT: '#FFF4E0',
          warm: '#FCE7C4',
          aged: '#F3D9AD',
        },
        rani: {
          DEFAULT: '#FF2E88',
          deep: '#CC1666',
          soft: '#FF70AD',
        },
        gold: {
          DEFAULT: '#FFC83D',
          rich: '#D99B16',
          pale: '#FFE499',
          antique: '#9E6E0B',
        },
        winteal: {
          DEFAULT: '#008080',
          dark: '#005757',
          light: '#00A3A3',
        },
        win98: {
          face: '#C0C0C0',
          light: '#DFDFDF',
          bright: '#FFFFFF',
          dark: '#808080',
          shadow: '#404040',
          navy: '#000080',
          bsod: '#0000AA',
        },
        marigold: {
          DEFAULT: '#FF9800',
          bright: '#FFB72B',
          deep: '#E65100',
        },
        sindoor: '#C62828',
      },
      fontFamily: {
        display: ['"Rozha One"', 'Georgia', 'serif'],
        body: ['"Poppins"', 'system-ui', 'sans-serif'],
        exe: ['"VT323"', '"Courier New"', 'monospace'],
        aunty: ['"Kalam"', '"Comic Sans MS"', 'cursive'],
      },
      boxShadow: {
        win98:
          'inset 1px 1px 0px #FFFFFF, inset -1px -1px 0px #404040, inset 2px 2px 0px #DFDFDF, inset -2px -2px 0px #808080',
        'win98-pressed':
          'inset 1px 1px 0px #404040, inset -1px -1px 0px #FFFFFF, inset 2px 2px 0px #808080, inset -2px -2px 0px #DFDFDF',
        'win98-window':
          'inset 1px 1px 0px #FFFFFF, inset -1px -1px 0px #404040, inset 2px 2px 0px #DFDFDF, inset -2px -2px 0px #808080, 6px 8px 0px rgba(25, 2, 10, 0.55)',
        patrika:
          '0 0 0 2px #FFC83D, 0 0 0 5px #5B0A1E, 0 0 0 7px #FFC83D, 0 18px 40px rgba(15, 0, 5, 0.55)',
        'gold-glow': '0 0 24px rgba(255, 200, 61, 0.45)',
        'rani-glow': '0 6px 0 #8F0D46, 0 14px 28px rgba(255, 46, 136, 0.45)',
        'stamp': '0 10px 30px rgba(0, 0, 0, 0.35)',
      },
      keyframes: {
        wobbleSoft: {
          '0%, 100%': { transform: 'rotate(-1deg) scale(1)' },
          '25%': { transform: 'rotate(1.4deg) scale(1.03)' },
          '50%': { transform: 'rotate(-1.2deg) scale(1.01)' },
          '75%': { transform: 'rotate(1deg) scale(1.04)' },
        },
        peekBob: {
          '0%, 100%': { transform: 'translateY(0px) rotate(-1deg)' },
          '50%': { transform: 'translateY(-6px) rotate(1deg)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        shimmerGold: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        blinkCursor: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
      },
      animation: {
        wobble: 'wobbleSoft 2.8s ease-in-out infinite',
        peek: 'peekBob 3.4s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
        'shimmer-gold': 'shimmerGold 5s ease infinite',
        blink: 'blinkCursor 0.9s step-end infinite',
      },
    },
  },
  plugins: [],
};
