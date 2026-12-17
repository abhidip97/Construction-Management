import { useEffect, useRef } from 'react'

export function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) { el?.classList.add('in'); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { threshold: 0.12 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>
}

export function Section({ id, className = '', children }) {
  return (
    <section id={id} className={`px-5 py-20 sm:px-8 lg:py-28 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  )
}

export function Heading({ title, text, light = false, center = true }) {
  return (
    <Reveal className={`${center ? 'mx-auto text-center' : ''} mb-12 max-w-2xl`}>
      <h2 className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${light ? 'text-white' : 'text-navy'}`}>{title}</h2>
      {text && <p className={`mt-4 text-lg leading-relaxed ${light ? 'text-blue-200' : 'text-mute'}`}>{text}</p>}
    </Reveal>
  )
}

export const Card = ({ className = '', children }) => (
  <div className={`rounded-2xl border border-slate-200/80 bg-white shadow-card ${className}`}>{children}</div>
)

export const nf = (n) => 'NPR ' + n.toLocaleString('en-US')

export function Ring({ value, size = 96, stroke = 10, label }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2E8F0" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#2563EB" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-navy">{value}%</span>
        {label && <span className="text-[10px] text-mute">{label}</span>}
      </div>
    </div>
  )
}

export const Bar = ({ value, color = 'bg-brand' }) => (
  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
    <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${value}%` }} />
  </div>
)
