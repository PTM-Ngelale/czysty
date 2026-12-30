import { Resend } from 'resend'
import { EMAIL_FOOTER_HTML, escapeHtml, getBookingAdminRecipients, pickBookingMetaFields, renderBookingDetailsHtml } from '@/lib/email-templates'
import { sendBookingWhatsApp } from '@/lib/whatsapp'
import { planTotal } from '@/lib/booking-price'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = 'Czysty Cleaners <bookings@czystycleaners.com>'

export type PaidBooking = {
  /** Which route is reporting the payment. It is printed in the email, so the two emails differ (see below). */
  source: 'checkout' | 'webhook' | 'commerce'
  txRef: string
  amount: number
  paymentType?: string
  name: string
  firstName: string
  phone?: string
  email: string
  details: Record<string, unknown>
}

/**
 * Tells staff and the customer about a payment that has been verified.
 * Returns false when the amount is less than the plan costs: staff are told, the customer isn't confirmed.
 *
 * A payment can be reported more than once (a refresh, or the page and the webhook). Reports share an
 * idempotency key but each email has a random comment in it, so Resend refuses every one after the
 * first, which tells us the work is already done.
 */
export async function notifyPaidBooking(p: PaidBooking): Promise<boolean> {
  const meta = pickBookingMetaFields(p.details)
  // Commerce sets the price and checks the payment itself. Flutterwave payments are checked here.
  const viaCommerce = p.source === 'commerce'
  const expected = viaCommerce ? p.amount : planTotal(typeof p.details.planId === 'string' ? p.details.planId : undefined, meta.months)
  const underpaid = expected !== null && p.amount < expected
  const naira = `₦${p.amount.toLocaleString('en-NG')}`

  const warning = underpaid
    ? `Paid ${naira}, but this plan costs ₦${expected.toLocaleString('en-NG')}. The customer has not been sent a confirmation.`
    : expected === null
      ? 'The plan price could not be checked automatically. Please compare the amount with the plan.'
      : ''

  const row = (label: string, value: string) =>
    `<tr><td style="padding:8px;border:1px solid #ddd"><strong>${label}</strong></td><td style="padding:8px;border:1px solid #ddd">${escapeHtml(value)}</td></tr>`

  const admin = await resend.emails.send({
    from: FROM,
    to: getBookingAdminRecipients(),
    subject: `${warning ? 'Check amount' : 'Payment received'} — ${p.name.replace(/[\r\n]+/g, ' ')}`,
    html: `
      <h2 style="color:#085d33">Booking Paid</h2>
      ${warning ? `<p style="color:#b42318"><strong>${warning}</strong></p>` : ''}
      <table style="border-collapse:collapse;width:100%">
        ${row('Name', p.name)}
        ${row('Phone', p.phone ?? '')}
        ${row('Email', p.email)}
        ${row('Amount', naira)}
        ${row('Tx ref', p.txRef)}
        ${p.paymentType ? row('Payment type', p.paymentType) : ''}
      </table>
      ${renderBookingDetailsHtml(meta)}
      <p style="color:#4f6b58;font-size:12px">Confirmed via ${viaCommerce ? 'NanoTek Commerce' : `Flutterwave (${p.source})`}.</p>
      <!-- ${crypto.randomUUID()} -->
    `,
  }, { idempotencyKey: `${p.txRef}-admin` })

  if (admin.error) {
    if (/idempoten/i.test(admin.error.name ?? '')) return !underpaid // the other route got here first
    console.error('Payment admin email failed:', p.txRef, admin.error)
  }
  if (underpaid) return false

  const customer = await resend.emails.send({
    from: FROM,
    to: p.email,
    subject: 'Payment received — Czysty Cleaners',
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:0 auto;color:#022811">
        <h2 style="color:#085d33;margin-bottom:8px">Thanks, ${escapeHtml(p.firstName)}!</h2>
        <p style="color:#4f6b58;font-size:14px;line-height:1.6;margin-bottom:16px">
          We've received your payment of <strong>${naira}</strong> and your booking is confirmed.
        </p>
        <p style="color:#4f6b58;font-size:14px;line-height:1.6;margin-bottom:24px">
          Our team will be in touch about your first batch.
        </p>
        ${renderBookingDetailsHtml(meta)}
        ${EMAIL_FOOTER_HTML}
      </div>
    `,
  }, { idempotencyKey: `${p.txRef}-customer` })
  if (customer.error) console.error('Payment customer email failed:', p.txRef, customer.error)

  // Never throws, so it can't affect the verified response.
  await sendBookingWhatsApp({
    customerPhone: p.phone,
    customerName: p.firstName,
    amount: p.amount,
    txRef: p.txRef,
    bookingType: meta.bookingType,
    service: meta.service,
    months: meta.months,
    address: meta.address,
    landmark: meta.landmark,
  })
  return true
}
