tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Cormorant Infant"', 'Georgia', 'serif'],
        display: ['"Great Vibes"', 'cursive'],
      },
      colors: {
        canvas: '#FFFBF7',
        brand: {
          50:  '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
        },
        gold: {
          500: '#A16207',
          600: '#92400E',
        },
      },
      boxShadow: {
        card:         '0 2px 12px -2px rgba(234,88,12,0.06), 0 1px 3px 0 rgba(15,23,42,0.02)',
        'card-hover': '0 8px 24px -4px rgba(234,88,12,0.14), 0 2px 6px -1px rgba(15,23,42,0.03)',
        soft:         '0 10px 30px -10px rgba(234,88,12,0.28)',
      },
    },
  },
};
