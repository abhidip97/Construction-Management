import { useState } from 'react'
import { Check, Image as Img, SlidersHorizontal, CircleDot, Circle } from 'lucide-react'
import { Section, Heading, Card, Bar, Reveal } from './ui.jsx'

const ms = [
  { n: 'Foundation', v: 100, date: 'Aug 12, 2026', note: 'Foundation poured and cured. Inspection passed.' },
  { n: 'Columns', v: 70, date: 'Oct 30, 2026', note: 'Columns completed for Block A.' },
  { n: 'Brickwork', v: 40, date: 'Nov 02, 2026', note: 'Ground floor walls in progress.' },
  { n: 'Painting', v: 0, date: 'Not started', note: 'Scheduled after plastering.' },
]
const status = (v) => (v === 100 ? 'Completed' : v > 0 ? 'In Progress' : 'Pending')

export default function ProgressShowcase() {
  const [i, setI] = useState(1)
  const m = ms[i]
  return (
    <Section id="progress" className="bg-white">
      <Heading title="Know Exactly Where Your Project Stands." text="Track construction activities through customizable milestones. Monitor completion percentages, review site photographs, and maintain a complete history of project updates." />
      <Reveal>
        <Card className="grid overflow-hidden lg:grid-cols-[1fr_1.2fr]">
          <div className="border-b border-slate-100 p-6 lg:border-b-0 lg:border-r">
            <p className="mb-4 text-sm font-semibold text-navy">Milestones</p>
            <div className="space-y-2">
              {ms.map((x, k) => (
                <button key={x.n} onClick={() => setI(k)} className={`w-full rounded-xl border p-4 text-left transition ${i === k ? 'border-brand bg-blue-50/60' : 'border-slate-100 hover:border-slate-300'}`}>
                  <div className="flex items-center gap-3">
                    {x.v === 100 ? <span className="grid h-6 w-6 place-items-center rounded-full bg-ok text-white"><Check size={14} /></span> : x.v > 0 ? <CircleDot size={24} className="text-brand" /> : <Circle size={24} className="text-slate-300" />}
                    <span className="flex-1 font-semibold text-navy">{x.n}</span>
                    <span className="text-sm font-semibold text-mute">{x.v}%</span>
                  </div>
                  <div className="mt-3 pl-9"><Bar value={x.v} color={x.v === 100 ? 'bg-ok' : 'bg-brand'} /></div>
                </button>
              ))}
            </div>
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-canvas p-3 text-sm text-mute">
              <SlidersHorizontal size={18} className="mt-0.5 shrink-0 text-brand" /> Milestones are fully customizable. Add, rename, or reorder them for any type of construction project.
            </p>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-navy">Latest progress update</p>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${m.v === 100 ? 'bg-green-50 text-ok' : m.v > 0 ? 'bg-blue-50 text-brand' : 'bg-slate-100 text-mute'}`}>{status(m.v)}</span>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-mute">Milestone</dt><dd className="font-semibold">{m.n}</dd></div>
              <div><dt className="text-mute">Date</dt><dd className="font-semibold">{m.date}</dd></div>
              <div><dt className="text-mute">Progress</dt><dd className="font-semibold">{m.v}%</dd></div>
              <div><dt className="text-mute">Description</dt><dd className="font-semibold">{m.note}</dd></div>
            </dl>
            <p className="mb-3 mt-7 text-sm font-semibold text-navy">Site photographs</p>
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((k) => (
                <div key={k} className="grid aspect-[4/3] place-items-center rounded-xl bg-gradient-to-br from-slate-200 to-slate-300 text-slate-500"><Img size={26} /></div>
              ))}
            </div>
            <p className="mt-2 text-xs text-mute">Replace these tiles with your own site photos.</p>
          </div>
        </Card>
      </Reveal>
    </Section>
  )
}
