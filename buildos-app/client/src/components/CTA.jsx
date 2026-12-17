import { Link } from 'react-router-dom'

export default function CTA() {
  return (
    <section id="contact" className="relative overflow-hidden bg-navy px-5 py-24 sm:px-8">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand/20 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-brand/20 blur-3xl" aria-hidden />
      <div className="relative mx-auto max-w-3xl text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Ready to Take Control of Your Construction Projects?</h2>
        <p className="mt-4 text-lg text-blue-200">Bring your projects, expenses, teams, and progress together with BuildOS.</p>
        <Link to="/register" className="mt-8 inline-block rounded-xl bg-brand px-8 py-4 font-semibold text-white shadow-lg shadow-blue-900/40 transition hover:bg-blue-500 active:scale-95">Get Started Today</Link>
        <p className="mt-4 text-sm text-blue-300">Start managing your projects smarter.</p>
      </div>
    </section>
  )
}
