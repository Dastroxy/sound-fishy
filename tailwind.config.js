/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        fishy: ['"Patrick Hand SC"', 'cursive'],
        body: ['"Patrick Hand SC"', 'sans-serif'],
      },
      colors: {
        ocean: {
          deep: '#0a2540',
          mid: '#0e4d7a',
          light: '#1a8cba',
          foam: '#b8f0ff',
        },
        fish: {
          red: '#ff4d4d',
          blue: '#4da6ff',
          gold: '#ffd700',
        },
        coral: '#ff7f50',
        seaweed: '#2ecc71',
      },
      keyframes: {
        wiggle: {
          '0%,100%': { transform: 'rotate(-8deg)' },
          '50%': { transform: 'rotate(8deg)' },
        },
        bobble: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        splashIn: {
          '0%': { transform: 'scale(0) rotate(-20deg)', opacity: '0' },
          '60%': { transform: 'scale(1.2) rotate(5deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
        bubble: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '0.8' },
          '100%': { transform: 'translateY(-100px) scale(1.5)', opacity: '0' },
        },
        swimLeft: {
          '0%': { transform: 'translateX(110%)' },
          '100%': { transform: 'translateX(-110%)' },
        },
        flip: {
          '0%': { transform: 'rotateY(0deg)' },
          '100%': { transform: 'rotateY(180deg)' },
        },
      },
      animation: {
        wiggle: 'wiggle 0.6s ease-in-out infinite',
        bobble: 'bobble 2s ease-in-out infinite',
        splashIn: 'splashIn 0.5s ease-out forwards',
        bubble: 'bubble 2s ease-in forwards',
        swimLeft: 'swimLeft 8s linear infinite',
        flip: 'flip 0.6s ease-in-out forwards',
      },
    },
  },
  plugins: [],
};
