import { NextResponse } from 'next/server'
import { notifyPaidBooking } from '@/lib/payment-notify'

export async function POST(request: Request) {
  const signature = request.headers.get('verif-hash')
  const secretHash = process.env.FLUTTERWAVE_WEBHOOK_SECRET_HASH

  if (!secretHash || signature !== secretHash) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const body = await request.json()
  const txId = body?.data?.id

  if (body?.event !== 'charge.completed' || !txId) {
    return NextResponse.json({ ok: true })
  }

  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY
  if (!secretKey) {
    console.error('FLUTTERWAVE_SECRET_KEY is not configured.')
    return NextResponse.json({ error: 'Payment verification is not configured.' }, { status: 500 })
  }

  try {
    // Re-verify server-side rather than trusting the webhook payload alone.
    const verifyRes = await fetch(
      `https://api.flutterwave.com/v3/transactions/${txId}/verify`,
      { headers: { Authorization: `Bearer ${secretKey}` } },
    )
    const verifyData = await verifyRes.json()
    const tx = verifyData?.data

    const isValid =
      verifyRes.ok &&
      verifyData?.status === 'success' &&
      tx?.status === 'successful' &&
      tx?.currency === 'NGN' &&
      tx?.customer?.email

    if (!isValid) {
      console.error('Flutterwave webhook: re-verification failed:', verifyData)
      return NextResponse.json({ ok: true })
    }

    const name = tx.customer.name ?? ''
    await notifyPaidBooking({
      source: 'webhook',
      txRef: tx.tx_ref,
      amount: Number(tx.amount),
      paymentType: tx.payment_type,
      name,
      firstName: name.split(' ')[0],
      phone: tx.customer.phone_number,
      email: tx.customer.email,
      details: tx.meta ?? {},
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Flutterwave webhook error:', err)
    return NextResponse.json({ error: 'Failed to process webhook.' }, { status: 500 })
  }
}
