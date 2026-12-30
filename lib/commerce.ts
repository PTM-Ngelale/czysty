/**
 * Laundry plans run on NanoTek Commerce: it holds the plans and prices, takes the Paystack
 * payment (settling to Czysty's own bank account) and keeps the subscriber list staff use.
 * This site shows the booking form and calls Commerce's public API.
 */
import { LAUNDRY_OPTIONS } from './booking-catalog'

export const COMMERCE_API = (
  process.env.NEXT_PUBLIC_COMMERCE_API ?? 'https://commerce.nanotekai.com/api/public/czysty-cleaners'
).replace(/\/$/, '')

export type LaundryPlan = {
  id: string
  planName: string
  tagline: string
  price: number // naira a month
  itemsPerMonth: number | null
  maxPerBatch: number | null
  features: string[]
}

export type Plans = { plans: LaundryPlan[]; maxMonths: number }

type CommercePlan = {
  id: string
  name: string
  description: string | null
  price_kobo: number
  items_per_month: number | null
  max_per_batch: number | null
}

export type SubscriptionSummary = {
  reference: string
  paid: boolean
  paid_at: string | null
  plan_name: string
  months: number
  items_per_month: number | null
  max_per_batch: number | null
  total_kobo: number
}

/** In Commerce a plan's description reads "Wash & Fold · Self drop off": the tagline first, then extra bullet points. */
function toPlan(p: CommercePlan): LaundryPlan {
  const [tagline = '', ...extras] = (p.description ?? '').split('·').map((s) => s.trim()).filter(Boolean)
  return {
    id: p.id,
    planName: p.name,
    tagline,
    price: p.price_kobo / 100,
    itemsPerMonth: p.items_per_month,
    maxPerBatch: p.max_per_batch,
    features: [
      ...(p.items_per_month ? [`${p.items_per_month} items per month`] : []),
      ...(p.max_per_batch ? [`Max ${p.max_per_batch} items per batch`] : []),
      ...extras,
    ],
  }
}

/** Plans on sale. If Commerce can't be reached, the last known plans are shown so the page still works. */
export async function getPlans(): Promise<Plans> {
  try {
    const res = await fetch(`${COMMERCE_API}/plans`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw new Error(`Commerce plans ${res.status}`)
    const data = (await res.json()) as { max_months: number; plans: CommercePlan[] }
    if (!data.plans.length) throw new Error('Commerce has no plans on sale')
    return { plans: data.plans.map(toPlan), maxMonths: data.max_months }
  } catch (err) {
    console.error('Could not load plans from Commerce:', err)
    return { plans: LAUNDRY_OPTIONS.map((p) => ({ ...p, features: [...p.features] })), maxMonths: 3 }
  }
}

export const cheapestPrice = (plans: LaundryPlan[]) => Math.min(...plans.map((p) => p.price))
