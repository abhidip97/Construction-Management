import { ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { Section, Heading, Card, Reveal } from './ui.jsx'

const bvs = [{ n: 'Foundation', Budget: 400, Spent: 380 }, { n: 'Structure', Budget: 800, Spent: 760 }, { n: 'Walls', Budget: 500, Spent: 330 }, { n: 'Finish', Budget: 300, Spent: 70 }]
const monthly = [{ m: 'May', v: 210 }, { m: 'Jun', v: 260 }, { m: 'Jul', v: 240 }, { m: 'Aug', v: 330 }, { m: 'Sep', v: 410 }, { m: 'Oct', v: 520 }]
const comp = [{ m: 'May', v: 12 }, { m: 'Jun', v: 24 }, { m: 'Jul', v: 38 }, { m: 'Aug', v: 51 }, { m: 'Sep', v: 63 }, { m: 'Oct', v: 72 }]
const tasks = [{ w: 'W1', Done: 14, Late: 2 }, { w: 'W2', Done: 18, Late: 1 }, { w: 'W3', Done: 16, Late: 4 }, { w: 'W4', Done: 22, Late: 2 }]
const ax = { tickLine: false, axisLine: false, fontSize: 12 }

const Chart = ({ title, sub, children }) => (
  <Card className="p-5"><p className="font-semibold text-navy">{title}</p><p className="mb-3 text-xs text-mute">{sub}</p><div className="h-52"><ResponsiveContainer>{children}</ResponsiveContainer></div></Card>
)

export default function Analytics() {
  return (
    <Section id="analytics">
      <Heading title="Turn Project Data Into Better Decisions." text="Understand project performance through clear analytics and meaningful reports." />
      <Reveal className="grid gap-5 md:grid-cols-2">
        <Chart title="Budget vs Spent" sub="By phase, NPR thousands">
          <BarChart data={bvs}><CartesianGrid vertical={false} stroke="#E2E8F0" /><XAxis dataKey="n" {...ax} /><YAxis {...ax} width={36} /><Tooltip /><Bar dataKey="Budget" fill="#93C5FD" radius={[4, 4, 0, 0]} /><Bar dataKey="Spent" fill="#2563EB" radius={[4, 4, 0, 0]} /></BarChart>
        </Chart>
        <Chart title="Monthly Expenses" sub="NPR thousands">
          <LineChart data={monthly}><CartesianGrid vertical={false} stroke="#E2E8F0" /><XAxis dataKey="m" {...ax} /><YAxis {...ax} width={36} /><Tooltip /><Line dataKey="v" name="Expenses" stroke="#2563EB" strokeWidth={3} dot={{ r: 4 }} /></LineChart>
        </Chart>
        <Chart title="Project Completion" sub="Percent complete over time">
          <AreaChart data={comp}><CartesianGrid vertical={false} stroke="#E2E8F0" /><XAxis dataKey="m" {...ax} /><YAxis {...ax} width={36} domain={[0, 100]} /><Tooltip /><Area dataKey="v" name="Complete %" stroke="#16A34A" fill="#BBF7D0" strokeWidth={3} /></AreaChart>
        </Chart>
        <Chart title="Task Performance" sub="Completed vs delayed tasks per week">
          <BarChart data={tasks}><CartesianGrid vertical={false} stroke="#E2E8F0" /><XAxis dataKey="w" {...ax} /><YAxis {...ax} width={36} /><Tooltip /><Bar dataKey="Done" stackId="a" fill="#2563EB" /><Bar dataKey="Late" stackId="a" fill="#F59E0B" radius={[4, 4, 0, 0]} /></BarChart>
        </Chart>
      </Reveal>
    </Section>
  )
}
