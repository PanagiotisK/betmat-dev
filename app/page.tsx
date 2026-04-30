import Navbar      from '@/components/Navbar'
import Hero        from '@/components/Hero'
import Stats       from '@/components/Stats'
import Services    from '@/components/Services'
import RecentTips  from '@/components/RecentTips'
import PollSection from '@/components/Poll'
import TelegramCTA from '@/components/TelegramCTA'
import Footer      from '@/components/Footer'

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <Services />
        <RecentTips />
        <PollSection />
        <TelegramCTA />
      </main>
      <Footer />
    </>
  )
}
