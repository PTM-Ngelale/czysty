import ScrollRevealProvider from '@/components/ScrollRevealProvider'
import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import Pricing from '@/components/Pricing'
import HowItWorks from '@/components/HowItWorks'
import Gallery from '@/components/Gallery'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import ScrollToTop from '@/components/ScrollToTop'

export default function Home() {
  return (
    <ScrollRevealProvider>
      <Navbar />
      <Hero />
      <Pricing />
      <HowItWorks />
      <Gallery />
      <Contact />
      <Footer />
      <ScrollToTop />
    </ScrollRevealProvider>
  )
}
