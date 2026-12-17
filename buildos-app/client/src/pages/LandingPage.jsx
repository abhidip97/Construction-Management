import Navbar from '../components/Navbar.jsx'
import Hero from '../components/Hero.jsx'
import Features from '../components/Features.jsx'
import ProgressShowcase from '../components/ProgressShowcase.jsx'
import ExpenseShowcase from '../components/ExpenseShowcase.jsx'
import Analytics from '../components/Analytics.jsx'
import HowItWorks from '../components/HowItWorks.jsx'
import UserRoles from '../components/UserRoles.jsx'
import AISection from '../components/AISection.jsx'
import CTA from '../components/CTA.jsx'
import Footer from '../components/Footer.jsx'

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <ProgressShowcase />
        <ExpenseShowcase />
        <Analytics />
        <HowItWorks />
        <UserRoles />
        <AISection />
        <CTA />
      </main>
      <Footer />
    </>
  )
}
