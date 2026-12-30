import type { Metadata } from 'next'
import { Syne, Inter } from 'next/font/google'
import './globals.css'
import { formatNaira } from '@/lib/booking-catalog'
import { cheapestPrice, getPlans } from '@/lib/commerce'

const syne = Syne({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-display',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
})

export async function generateMetadata(): Promise<Metadata> {
  const { plans } = await getPlans()
  return {
    title: 'Czysty Cleaners: monthly laundry plans in Port Harcourt',
    description: `Laundry from ${formatNaira(cheapestPrice(plans))} a month in Port Harcourt. Drop off at D-Line, Eliozu or Ozuoba. Dry cleaning, and home and office cleaning too.`,
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  )
}
