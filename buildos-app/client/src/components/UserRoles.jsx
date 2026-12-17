import { ShieldCheck, ClipboardList, HardHat, Users } from 'lucide-react'
import { Section, Heading, Card, Reveal } from './ui.jsx'

const roles = [
  [ShieldCheck, 'Admin', 'Manage company operations, users, projects, and reports.'],
  [ClipboardList, 'Project Manager', 'Monitor project performance, assign tasks, and manage budgets.'],
  [HardHat, 'Site Engineer', 'Update milestones, upload site photographs, and submit daily reports.'],
  [Users, 'Client', 'View project progress, photographs, timelines, and shared documents.'],
]

export default function UserRoles() {
  return (
    <Section id="solutions">
      <Heading title="One Platform. Every Project Stakeholder." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {roles.map(([I, t, d]) => (
          <Reveal key={t} className="h-full">
            <Card className="h-full p-6 transition hover:border-brand/40">
              <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-navy text-white"><I size={22} /></span>
              <h3 className="font-bold text-navy">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">{d}</p>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
