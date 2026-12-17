import { Section, Heading, Reveal } from './ui.jsx'

const steps = [
  ['Create Your Project', 'Register your company and create a project workspace.'],
  ['Track Your Progress', 'Manage milestones, assign tasks, record expenses, and upload site updates.'],
  ['Make Better Decisions', 'Monitor project performance, generate reports, and control costs.'],
]

export default function HowItWorks() {
  return (
    <Section id="about" className="bg-white">
      <Heading title="Construction Management, Simplified." />
      <Reveal>
        <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
          <span className="absolute left-5 top-5 hidden h-0.5 bg-slate-200 md:left-[16%] md:right-[16%] md:block" aria-hidden />
          <span className="absolute bottom-5 left-5 top-5 w-0.5 bg-slate-200 md:hidden" aria-hidden />
          {steps.map(([t, d], i) => (
            <li key={t} className="relative flex gap-5 md:flex-col md:items-center md:text-center">
              <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand font-bold text-white ring-8 ring-white">{i + 1}</span>
              <div><h3 className="text-lg font-bold text-navy">{t}</h3><p className="mt-2 max-w-xs leading-relaxed text-mute">{d}</p></div>
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  )
}
