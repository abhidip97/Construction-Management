import { FileText, CalendarDays, Receipt, Sparkles, Send } from 'lucide-react'
import { Section, Heading, Card, Reveal } from './ui.jsx'

const caps = [
  [FileText, 'AI Report Generator', 'Draft project reports from your recorded data.'],
  [CalendarDays, 'AI Weekly Summary', 'Get a summary of the week\u2019s updates, tasks, and site activity.'],
  [Receipt, 'AI Expense Insights', 'Spot spending patterns and budget risks in your expenses.'],
]

export default function AISection() {
  return (
    <Section id="ai" className="bg-white">
      <Heading title="Smarter Reporting With AI Assistance." text="Spend less time preparing reports and more time managing your construction projects." />
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          {caps.map(([I, t, d]) => (
            <Reveal key={t}>
              <div className="flex gap-4 rounded-2xl bg-canvas p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand text-white"><I size={22} /></span>
                <div><h3 className="font-bold text-navy">{t}</h3><p className="mt-1 text-sm text-mute">{d}</p></div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3"><Sparkles size={18} className="text-brand" /><span className="font-semibold text-navy">AI Assistant</span></div>
            <div className="space-y-4 p-5 text-sm">
              <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-sm bg-brand px-4 py-2.5 text-white">Summarize this week for Riverside Tower</div>
              <div className="max-w-[88%] rounded-2xl rounded-bl-sm bg-canvas px-4 py-3 leading-relaxed">
                Here is your weekly summary:
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>Columns milestone moved from 55% to 70%.</li>
                  <li>NPR 470,000 recorded across 6 expenses.</li>
                  <li>2 tasks are overdue: Electrical Wiring, Interior Painting.</li>
                </ul>
                <p className="mt-2">Would you like a detailed report?</p>
              </div>
            </div>
            <div className="flex items-center gap-2 border-t border-slate-100 p-3">
              <div className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-mute">Ask something...</div>
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white"><Send size={16} /></span>
            </div>
          </Card>
        </Reveal>
      </div>
    </Section>
  )
}
