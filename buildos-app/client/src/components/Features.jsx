import { FolderKanban, TrendingUp, Receipt, ListChecks, Boxes, BookOpen, Truck, BarChart3, Sparkles, Eye, Wallet, Lightbulb } from 'lucide-react'
import { Section, Heading, Card, Reveal } from './ui.jsx'
import { useGoTo } from '../lib/nav.js'

const values = [
  [Eye, 'Complete Project Visibility', 'Monitor project progress, milestones, deadlines, and team activities.'],
  [Wallet, 'Financial Control', 'Track expenses, monitor budgets, and manage payments.'],
  [Lightbulb, 'Smarter Decisions', 'Transform project data into meaningful insights through analytics and reporting.'],
]
const features = [
  [FolderKanban, 'Project Management', 'Manage multiple construction projects from a centralized workspace.', null],
  [TrendingUp, 'Progress Tracking', 'Monitor construction progress through flexible milestones, updates, and site photographs.', 'progress'],
  [Receipt, 'Expense Management', 'Track every project expense, compare spending against budgets, and maintain financial control.', 'expenses'],
  [ListChecks, 'Task Management', 'Assign responsibilities, manage deadlines, and monitor task completion.', null],
  [Boxes, 'Material Inventory', 'Monitor material purchases, consumption, and remaining stock.', null],
  [BookOpen, 'Site Diary', 'Maintain daily construction records, workforce details, site activities, and photographs.', null],
  [Truck, 'Equipment Management', 'Track equipment availability, project allocation, and maintenance schedules.', null],
  [BarChart3, 'Analytics & Reports', 'Understand project performance through visual dashboards, financial charts, and reports.', 'analytics'],
  [Sparkles, 'AI Assistant', 'Generate reports, summarize project activities, and discover useful project insights.', 'ai'],
]

export default function Features() {
  const goTo = useGoTo()
  return (
    <>
      <Section id="value" className="bg-white">
        <Heading title="Everything Your Construction Project Needs. In One Place." text="From the first milestone to the final payment, BuildOS brings your entire construction workflow together." />
        <div className="grid gap-6 md:grid-cols-3">
          {values.map(([I, t, d]) => (
            <Reveal key={t}>
              <div className="h-full rounded-2xl bg-canvas p-7">
                <span className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-brand text-white"><I size={24} /></span>
                <h3 className="text-lg font-bold text-navy">{t}</h3>
                <p className="mt-2 leading-relaxed text-mute">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section id="features">
        <Heading title="Powerful Tools. Simplified Construction Management." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([I, t, d, link]) => (
            <Reveal key={t} className="h-full">
              <Card className={`group h-full p-6 transition hover:-translate-y-0.5 hover:border-brand/40 ${link ? 'cursor-pointer' : ''}`}>
                <div onClick={link ? () => goTo(link) : undefined} onKeyDown={link ? (e) => e.key === 'Enter' && goTo(link) : undefined} role={link ? 'button' : undefined} tabIndex={link ? 0 : undefined}>
                  <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-brand transition group-hover:bg-brand group-hover:text-white"><I size={22} /></span>
                  <h3 className="font-bold text-navy">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{d}</p>
                  {link && <span className="mt-3 inline-block text-sm font-semibold text-brand">See it in action</span>}
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  )
}
