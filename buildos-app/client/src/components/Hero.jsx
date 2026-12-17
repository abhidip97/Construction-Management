import { Link } from 'react-router-dom'
import { CheckCircle2, Wallet, TrendingDown, PiggyBank } from 'lucide-react'
import { Card, Bar, Ring, nf } from './ui.jsx'
import { useGoTo } from '../lib/nav.js'

function Skyline() {
  return (
    <svg viewBox="0 0 600 400" className="pointer-events-none absolute -right-10 top-0 h-full w-full max-w-[680px] text-navy opacity-[0.06]" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="3">
        <path d="M80 400V60M120 400V60M80 100h40M80 140h40M80 180h40M80 220h40M80 260h40M80 300h40M80 340h40" />
        <path d="M40 60h330M100 60L40 20h330M370 60v70M200 60v40" />
        <path d="M330 400V250h120v150M360 250v150M390 250v150M420 250v150M330 300h120M330 350h120" />
        <path d="M470 400V190h100v210M470 240h100M470 290h100M470 340h100" />
      </g>
    </svg>
  )
}

const expenses = [
  ['Cement – ABC Cement', 'Material', 120000],
  ['Site crew wages', 'Labor', 200000],
  ['Excavator rental', 'Equipment', 150000],
]
const milestones = [['Foundation', 100], ['Columns', 70], ['Brickwork', 40]]

export default function Hero() {
  const goTo = useGoTo()
  return (
    <section id="home" className="relative overflow-hidden px-5 pb-20 pt-12 sm:px-8 lg:pb-28 lg:pt-20">
      <Skyline />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-[3.5rem]">
            Build Smarter.<br />Manage Better.<br />Deliver On Time.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-mute">
            Take control of every construction project with one centralized platform. Track progress, manage expenses, coordinate teams, and make smarter decisions with BuildOS.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="rounded-xl bg-brand px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 active:scale-95">Get Started Free</Link>
            <button onClick={() => goTo('features')} className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-semibold text-navy transition hover:border-brand hover:text-brand">Explore Features</button>
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm font-medium text-mute"><CheckCircle2 size={18} className="text-ok" /> One platform. Complete project visibility.</p>
        </div>

        <Card className="relative p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-mute">Project Overview</p>
              <h3 className="text-lg font-bold text-navy">Riverside Tower</h3>
              <p className="text-xs text-mute">Kathmandu, Nepal</p>
            </div>
            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-ok">On Track</span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[[Wallet, 'Total Budget', 5000000, 'text-brand bg-blue-50'], [TrendingDown, 'Total Spent', 3100000, 'text-orange-500 bg-orange-50'], [PiggyBank, 'Remaining', 1900000, 'text-ok bg-green-50']].map(([I, l, v, c]) => (
              <div key={l} className="rounded-xl border border-slate-100 p-3">
                <span className={`mb-2 grid h-7 w-7 place-items-center rounded-lg ${c}`}><I size={15} /></span>
                <p className="text-[11px] text-mute">{l}</p>
                <p className="text-[13px] font-bold text-navy sm:text-sm">{nf(v)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr]">
            <div className="flex items-center gap-4 rounded-xl border border-slate-100 p-4">
              <Ring value={72} label="Complete" />
              <p className="text-xs text-mute sm:hidden">Project completion</p>
            </div>
            <div className="space-y-3 rounded-xl border border-slate-100 p-4">
              <p className="text-xs font-semibold text-navy">Milestone Progress</p>
              {milestones.map(([n, v]) => (
                <div key={n}><div className="mb-1 flex justify-between text-xs"><span>{n}</span><span className="text-mute">{v}%</span></div><Bar value={v} color={v === 100 ? 'bg-ok' : 'bg-brand'} /></div>
              ))}
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-slate-100 p-4">
            <p className="mb-2 text-xs font-semibold text-navy">Recent Expenses</p>
            {expenses.map(([n, c, a]) => (
              <div key={n} className="flex items-center justify-between border-t border-slate-100 py-2 text-xs first:border-0">
                <span className="truncate pr-2">{n} <span className="text-mute">· {c}</span></span><span className="font-semibold">{nf(a)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  )
}
