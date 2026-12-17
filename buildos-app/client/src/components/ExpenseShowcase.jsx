import { ResponsiveContainer, BarChart, Bar as RBar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts'
import { Section, Heading, Card, Bar, nf, Reveal } from './ui.jsx'

const cats = [{ name: 'Material', value: 45, c: '#2563EB' }, { name: 'Labor', value: 30, c: '#16A34A' }, { name: 'Equipment', value: 15, c: '#F59E0B' }, { name: 'Others', value: 10, c: '#94A3B8' }]
const bvs = [{ m: 'Jul', Budget: 300, Spent: 280 }, { m: 'Aug', Budget: 350, Spent: 330 }, { m: 'Sep', Budget: 400, Spent: 410 }, { m: 'Oct', Budget: 450, Spent: 520 }]
const tx = [['30 Oct', 'ABC Cement', 'Material', 120000, 'Paid'], ['28 Oct', 'Site Crew', 'Labor', 200000, 'Paid'], ['25 Oct', 'XYZ Rentals', 'Equipment', 150000, 'Pending']]

export default function ExpenseShowcase() {
  return (
    <Section id="expenses" className="bg-navy">
      <Heading light title="Stay Ahead of Every Expense." text="Keep your construction budget under control with centralized expense tracking and real-time financial visibility." />
      <Reveal>
        <div className="rounded-3xl bg-white/5 p-3 ring-1 ring-white/10 sm:p-4">
          <div className="grid gap-4 rounded-2xl bg-canvas p-4 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-3">
              {[['Total Budget', 2000000, 'text-navy'], ['Total Spent', 1540000, 'text-orange-500'], ['Remaining', 460000, 'text-ok']].map(([l, v, c]) => (
                <Card key={l} className="p-4"><p className="text-sm text-mute">{l}</p><p className={`text-xl font-extrabold ${c}`}>{nf(v)}</p></Card>
              ))}
            </div>
            <Card className="p-5">
              <div className="mb-2 flex justify-between text-sm"><span className="font-semibold text-navy">Budget utilization</span><span className="font-bold text-brand">77%</span></div>
              <Bar value={77} />
            </Card>
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="p-5">
                <p className="mb-3 text-sm font-semibold text-navy">Budget vs Spent (NPR thousands)</p>
                <div className="h-52"><ResponsiveContainer><BarChart data={bvs}><CartesianGrid vertical={false} stroke="#E2E8F0" /><XAxis dataKey="m" tickLine={false} axisLine={false} fontSize={12} /><YAxis tickLine={false} axisLine={false} fontSize={12} width={36} /><Tooltip /><RBar dataKey="Budget" fill="#93C5FD" radius={[4, 4, 0, 0]} /><RBar dataKey="Spent" fill="#2563EB" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
              </Card>
              <Card className="p-5">
                <p className="mb-3 text-sm font-semibold text-navy">Expense categories</p>
                <div className="flex items-center gap-4">
                  <div className="h-44 w-44 shrink-0"><ResponsiveContainer><PieChart><Pie data={cats} dataKey="value" innerRadius={48} outerRadius={72} paddingAngle={2}>{cats.map((c) => <Cell key={c.name} fill={c.c} />)}</Pie></PieChart></ResponsiveContainer></div>
                  <ul className="space-y-2 text-sm">{cats.map((c) => <li key={c.name} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: c.c }} />{c.name} <span className="text-mute">{c.value}%</span></li>)}</ul>
                </div>
              </Card>
            </div>
            <Card className="overflow-x-auto p-5">
              <p className="mb-3 text-sm font-semibold text-navy">Recent transactions</p>
              <table className="w-full min-w-[420px] text-left text-sm">
                <tbody>
                  {tx.map(([d, v, c, a, s]) => (
                    <tr key={d} className="border-t border-slate-100"><td className="py-2.5 text-mute">{d}</td><td className="font-medium">{v}</td><td className="text-mute">{c}</td><td className="font-semibold">{nf(a)}</td>
                      <td className="text-right"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s === 'Paid' ? 'bg-green-50 text-ok' : 'bg-amber-50 text-amber-600'}`}>{s}</span></td></tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
