import { LAUNDRY_OPTIONS } from './booking-catalog'

export const MONTH_CHOICES = [1, 2, 3] as const

/** What a plan costs for a number of months, or null if the plan or months aren't ones we sell. */
export function planTotal(planId: string | undefined, months: string | number | undefined): number | null {
  const plan = LAUNDRY_OPTIONS.find((p) => p.id === planId)
  const count = Number(months)
  if (!plan || !(MONTH_CHOICES as readonly number[]).includes(count)) return null
  return plan.price * count
}
