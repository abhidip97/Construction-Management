export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { brand: '#2563EB', navy: '#172554', ink: '#1E293B', mute: '#64748B', ok: '#16A34A', canvas: '#F8FAFC' },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(23,37,84,.06), 0 8px 24px -12px rgba(23,37,84,.18)' },
    },
  },
  plugins: [],
}
