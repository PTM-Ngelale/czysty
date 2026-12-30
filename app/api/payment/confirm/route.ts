import { NextResponse } from 'next/server'
import { COMMERCE_API, type SubscriptionSummary } from '@/lib/commerce'
import { formatNaira } from '@/lib/booking-catalog'
import { notifyPaidBooking } from '@/lib/payment-notify'

// The return page calls this after Paystack. Commerce says whether the plan was really paid,
// and the first check after payment sends Czysty's own emails and WhatsApp messages.
// If the customer never comes back, Commerce still records the payment and emails the owner.

const NOTIFY_WITHIN_MS = 60 * 60 * 1000 // refreshing an old receipt page never sends again
const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const reference = clean(body?.reference, 40)
  if (!/^NTS-[A-Z0-9-]+$/.test(reference)) return NextResponse.json({ error: 'Unknown payment.' }, { status: 400 })

  let summary: SubscriptionSummary
  try {
    const res = await fetch(`${COMMERCE_API}/subscriptions/${reference}`, { cache: 'no-store', signal: AbortSignal.timeout(15000) })
    if (!res.ok) return NextResponse.json({ error: 'Could not check the payment.' }, { status: res.status === 404 ? 404 : 502 })
    summary = await res.json()
  } catch (err) {
    console.error('Commerce payment check failed:', reference, err)
    return NextResponse.json({ error: 'Could not check the payment.' }, { status: 502 })
  }

  const email = clean(body?.contact?.email, 200)
  const recent = summary.paid_at && Date.now() - new Date(summary.paid_at).getTime() < NOTIFY_WITHIN_MS
  if (summary.paid && recent && /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(email)) {
    const firstName = clean(body.contact.firstName, 60)
    const name = `${firstName} ${clean(body.contact.lastName, 60)}`.trim()
    const phone = clean(body.contact.phone, 40)
    const limits = [
      summary.items_per_month && `${summary.items_per_month} items a month`,
      summary.max_per_batch && `max ${summary.max_per_batch} per batch`,
    ].filter(Boolean).join(', ')
    try {
      await notifyPaidBooking({
        source: 'commerce',
        txRef: reference,
        amount: summary.total_kobo / 100,
        name,
        firstName,
        phone,
        email,
        details: {
          bookingType: 'Laundry',
          service: `${summary.plan_name} (${formatNaira(summary.total_kobo / 100 / summary.months)} a month${limits ? `, ${limits}` : ''})`,
          months: String(summary.months),
          customerName: name,
          customerPhone: phone,
          customerEmail: email,
          address: clean(body.address?.full, 250),
          landmark: clean(body.address?.landmark, 150),
          access: clean(body.address?.access, 60),
          ...(body.contact.bookingForSomeoneElse === true
            ? { notes: 'Booked by someone else for this customer. The email belongs to the person who booked.' }
            : {}),
        },
      })
    } catch (err) {
      console.error('Paid booking messages failed:', reference, err) // the payment itself is fine
    }
  }
  return NextResponse.json(summary)
}
