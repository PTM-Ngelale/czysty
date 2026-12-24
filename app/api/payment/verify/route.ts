import { NextResponse } from 'next/server'
import { notifyPaidBooking } from '@/lib/payment-notify'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const { transactionId, txRef, contact, bookingDetails } = body ?? {}

  if (!/^\d+$/.test(String(transactionId ?? '')) || !txRef || !contact?.email) {
    return NextResponse.json({ success: false, error: 'Missing verification fields.' }, { status: 400 })
  }

  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY
  if (!secretKey) {
    console.error('FLUTTERWAVE_SECRET_KEY is not configured.')
    return NextResponse.json({ success: false, error: 'Payment verification is not configured.' }, { status: 500 })
  }

  try {
    const verifyRes = await fetch(
      `https://api.flutterwave.com/v3/transactions/${transactionId}/verify`,
      { headers: { Authorization: `Bearer ${secretKey}` } },
    )
    const verifyData = await verifyRes.json()
    const tx = verifyData?.data

    const isValid =
      verifyRes.ok &&
      verifyData?.status === 'success' &&
      tx?.status === 'successful' &&
      tx?.tx_ref === txRef &&
      tx?.currency === 'NGN'

    if (!isValid) {
      console.error('Flutterwave verification failed:', txRef, verifyData?.status, verifyData?.message, tx?.status)
      return NextResponse.json({ success: false, error: 'Payment could not be verified.' }, { status: 400 })
    }

    // The amount is checked against our own price list, not a figure sent by the browser.
    const confirmed = await notifyPaidBooking({
      source: 'checkout',
      txRef,
      amount: Number(tx.amount),
      paymentType: tx.payment_type,
      name: `${contact.firstName ?? ''} ${contact.lastName ?? ''}`.trim(),
      firstName: String(contact.firstName ?? ''),
      phone: contact.phone,
      email: contact.email,
      details: bookingDetails ?? {},
    })

    return confirmed
      ? NextResponse.json({ success: true })
      : NextResponse.json({ success: false, error: 'The amount paid does not match the plan.' }, { status: 400 })
  } catch (err) {
    console.error('Flutterwave verify error:', err)
    return NextResponse.json({ success: false, error: 'Failed to verify payment.' }, { status: 500 })
  }
}
