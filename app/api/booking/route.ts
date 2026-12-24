import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { EMAIL_FOOTER_HTML, escapeHtml, getBookingAdminRecipients } from '@/lib/email-templates'

// Receives the "Send Message" form on the home page.
const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = 'Czysty Cleaners <bookings@czystycleaners.com>'

const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const name = clean(body?.name, 100)
  const phone = clean(body?.phone, 40)
  const email = clean(body?.email, 200)
  const message = clean(body?.message, 3000)

  if (!name || !phone || !message) {
    return NextResponse.json({ error: 'Name, phone and message are required.' }, { status: 400 })
  }
  const hasEmail = /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(email)

  const row = (label: string, value: string) =>
    `<tr><td style="padding:8px;border:1px solid #ddd"><strong>${label}</strong></td><td style="padding:8px;border:1px solid #ddd;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`

  try {
    const admin = await resend.emails.send({
      from: FROM,
      to: getBookingAdminRecipients(),
      ...(hasEmail ? { replyTo: email } : {}),
      subject: `New website message — ${name.replace(/[\r\n]+/g, ' ')}`,
      html: `
        <h2 style="color:#085d33">New website message</h2>
        <table style="border-collapse:collapse;width:100%">
          ${row('Name', name)}${row('Phone', phone)}${row('Email', email || 'Not given')}${row('Message', message)}
        </table>
      `,
    })
    if (admin.error) throw admin.error

    if (hasEmail) {
      const reply = await resend.emails.send({
        from: FROM,
        to: email,
        subject: 'We got your message — Czysty Cleaners',
        html: `
          <div style="font-family:sans-serif;max-width:500px;margin:0 auto;color:#022811">
            <h2 style="color:#085d33;margin-bottom:8px">Thanks for getting in touch</h2>
            <p style="color:#4f6b58;font-size:14px;line-height:1.6;margin-bottom:24px">
              We've received your message and will get back to you. We're open Monday to Saturday, 8am to 6pm.
            </p>
            ${EMAIL_FOOTER_HTML}
          </div>
        `,
      })
      if (reply.error) console.error('Message receipt email failed:', reply.error)
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Resend error:', err)
    return NextResponse.json({ error: 'Failed to send your message.' }, { status: 500 })
  }
}
