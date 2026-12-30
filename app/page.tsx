import ScrollRevealProvider from '@/components/ScrollRevealProvider'
import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import Pricing from '@/components/Pricing'
import HowItWorks from '@/components/HowItWorks'
import Gallery from '@/components/Gallery'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import ScrollToTop from '@/components/ScrollToTop'
import { cheapestPrice, getPlans } from '@/lib/commerce'

export default async function Home() {
  const { plans } = await getPlans()
  return (
    <ScrollRevealProvider>
      <Navbar />
      <Hero fromPrice={cheapestPrice(plans)} />
      <Pricing plans={plans} />
      <HowItWorks />
      <Gallery />
      <Contact />
      <Footer />
      <ScrollToTop />
    </ScrollRevealProvider>
  )
}
