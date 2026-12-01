tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Cormorant Infant"', 'Georgia', 'serif'],
        display: ['"Great Vibes"', 'cursive'],
      },
      colors: {
        canvas: '#FDF2F8',
        brand: {
          50:  '#FDF2F8',
          100: '#FCE7F3',
          200: '#FBCFE8',
          300: '#F9A8D4',
          400: '#F472B6',
          500: '#EC4899',
          600: '#DB2777',
          700: '#BE185D',
          800: '#9D174D',
        },
        gold: {
          500: '#A16207',
          600: '#92400E',
        },
      },
      boxShadow: {
        card:       '0 2px 12px -2px rgba(219,39,119,0.06), 0 1px 3px 0 rgba(15,23,42,0.02)',
        'card-hover':'0 8px 24px -4px rgba(219,39,119,0.14), 0 2px 6px -1px rgba(15,23,42,0.03)',
        soft:       '0 10px 30px -10px rgba(219,39,119,0.28)',
      },
    },
  },
};
