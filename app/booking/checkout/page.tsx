"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheckBig, Clock } from "lucide-react";
import { useGlidePill } from "@/components/motion/useGlidePill";
import { useFakeProgress } from "@/components/motion/useFakeProgress";
import { StepHeader } from "@/components/BookingStepHeader";
import { clearSavedBooking, useBooking, type Booking } from "@/lib/booking-store";
import { useFooter } from "@/lib/footer-context";
import { ACCESS_LABELS, CZYSTY_WHATSAPP, LAUNDRY_OPTIONS, formatNaira } from "@/lib/booking-catalog";
import type { BookingMetaFields } from "@/lib/email-templates";
import { loadFlutterwave } from "@/lib/flutterwave";

const MONTH_OPTIONS = [
  { value: 0 as const, months: 1, label: "1 month" },
  { value: 2 as const, months: 2, label: "2 months" },
  { value: 3 as const, months: 3, label: "3 months" },
];

const getPlan = (booking: Booking) => LAUNDRY_OPTIONS.find((o) => o.id === booking.laundryType);

/** Goes to staff in the payment email. planId lets the server check the amount paid. */
function buildMeta(booking: Booking, months: number): BookingMetaFields & { planId: string } {
  const { contact, address } = booking;
  const plan = getPlan(booking)!;
  return {
    planId: plan.id,
    bookingType: "Laundry",
    service: `${plan.planName}, ${plan.tagline} (${formatNaira(plan.price)} a month, ${plan.itemsPerMonth} items a month, max ${plan.maxPerBatch} per batch)`,
    months: String(months),
    customerName: `${contact!.firstName} ${contact!.lastName}`,
    customerPhone: contact!.phone,
    customerEmail: contact!.email,
    address: `${address!.full}, ${address!.area}`,
    ...(address!.landmark ? { landmark: address!.landmark } : {}),
    access: ACCESS_LABELS[address!.accessPermission],
    ...(contact!.bookingForSomeoneElse ? { notes: "Booked by someone else for this customer. The email belongs to the person who booked." } : {}),
  };
}

function whatsAppHref(booking: Booking, months: number, total: number, txRef: string, confirmed: boolean) {
  const lines = [
    confirmed ? "Hi Czysty! I just booked and paid online." : "Hi Czysty! I paid online, but the site is still checking my payment.",
    "",
    `Name: ${booking.contact!.firstName} ${booking.contact!.lastName}`,
    `Phone: ${booking.contact!.phone}`,
    `Address: ${booking.address!.full}, ${booking.address!.area}`,
    `Plan: ${getPlan(booking)!.planName}`,
    `Months: ${months}`,
    `Total: ${formatNaira(total)}`,
    `Payment ref: ${txRef}`,
    "Please confirm. Thank you!",
  ];
  return `https://wa.me/${CZYSTY_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
}

type Status = "idle" | "opening" | "checking" | "paid" | "unconfirmed";

export default function CheckoutPage() {
  const router = useRouter();
  const { booking, dispatch } = useBooking();
  const { setOverride } = useFooter();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [txRef, setTxRef] = useState("");
  const chargedRef = useRef(false);

  const choice = booking.checkout.prepayMonths;
  const months = choice || 1;
  const plan = getPlan(booking);
  const total = (plan?.price ?? 0) * months;
  const busy = status === "opening" || status === "checking";
  const { box, pill } = useGlidePill<HTMLDivElement>(choice);
  const payFill = useFakeProgress(busy, 3000);

  const finished = status === "paid" || status === "unconfirmed";

  useEffect(() => {
    // Once paid, "back" leaves the booking instead of returning to a Pay button.
    setOverride({ hideButtons: true, onBack: () => router.push(finished ? "/" : "/booking/contact") });
  }, [finished, router, setOverride]);

  useEffect(() => {
    loadFlutterwave().catch(() => {}); // Pay tries again if this fails
  }, []);

  useEffect(() => {
    if (!finished) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    // Leaving this page empties the booking, so going back can't lead to paying twice.
    return () => dispatch({ type: "RESET" });
  }, [finished, dispatch]);

  if (!plan || !booking.contact || !booking.address) return null;
  const { contact, address } = booking;

  async function pay() {
    setError("");
    setStatus("opening");
    let openCheckout: NonNullable<Window["FlutterwaveCheckout"]>;
    try {
      openCheckout = await loadFlutterwave();
    } catch {
      setStatus("idle");
      setError("The payment window didn't load. Check your internet and try again. You haven't been charged.");
      return;
    }

    chargedRef.current = false;
    const ref = `czysty-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const meta = buildMeta(booking, months);
    setTxRef(ref);

    const modal = openCheckout({
      public_key: process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY ?? "",
      tx_ref: ref,
      amount: total,
      currency: "NGN",
      payment_options: "card,banktransfer,ussd",
      customer: { email: contact.email, phone_number: contact.phone, name: `${contact.firstName} ${contact.lastName}` },
      customizations: {
        title: "Czysty Cleaners",
        description: `${plan!.planName}, ${months} month${months > 1 ? "s" : ""}`,
        logo: `${window.location.origin}/images/logo-green.png`,
      },
      meta,
      callback: async (response) => {
        // Flutterwave reports a good charge as either word, depending on the payment method.
        if (response.status !== "successful" && response.status !== "completed") {
          setStatus("idle");
          setError("The payment didn't go through. Try again, or message us on WhatsApp.");
          return;
        }
        chargedRef.current = true;
        setStatus("checking");
        clearSavedBooking();

        let confirmed = false;
        try {
          const res = await fetch("/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ transactionId: response.transaction_id, txRef: ref, contact, bookingDetails: meta }),
          });
          confirmed = (await res.json()).success === true;
        } catch {
          // Our own check failed, not the payment. The webhook confirms it separately.
        }
        modal?.close?.();
        setStatus(confirmed ? "paid" : "unconfirmed");
        if (confirmed) window.location.href = whatsAppHref(booking, months, total, ref, true);
      },
      onclose: () => {
        // The popup can close before our check finishes. Don't go back to "Pay" after a charge.
        if (!chargedRef.current) setStatus("idle");
      },
    });
  }

  if (finished) {
    const paid = status === "paid";
    return (
      <div className="max-w-md mx-auto px-5 py-14 text-center" role="status">
        {paid ? <CircleCheckBig size={56} className="mx-auto mb-5 text-czysty-green" aria-hidden="true" /> : <Clock size={56} className="mx-auto mb-5 text-czysty-green" aria-hidden="true" />}
        <h1 className="step-heading mb-4">{paid ? "Payment confirmed" : "We're checking your payment"}</h1>
        <p className="font-body text-czysty-black text-base leading-relaxed mb-3">
          {paid ? (
            <>Your {plan.planName} is booked. We&apos;ll send a receipt to <strong className="break-all">{contact.email}</strong>.</>
          ) : (
            <>We couldn&apos;t confirm it straight away. <strong>Please don&apos;t pay again.</strong> Send us the message below and we&apos;ll sort it out.</>
          )}
        </p>
        <p className="font-body text-czysty-muted text-sm mb-8 break-all">Payment ref: {txRef}</p>
        <a
          href={whatsAppHref(booking, months, total, txRef, paid)}
          className="czysty-btn czysty-btn-primary rounded-full w-full"
        >
          Message us on WhatsApp
        </a>
        <button type="button" onClick={() => router.push("/")} className="czysty-btn czysty-btn-green-outline rounded-full w-full mt-3">
          Back to home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      <StepHeader title="Review and pay" />

      <div className="bg-white rounded-2xl border border-czysty-green/15 divide-y divide-czysty-green/10 mb-8">
        <ReviewRow label="Plan" onEdit={() => router.push("/booking/laundry")} locked={busy}>
          <strong>{plan.planName}</strong>, {plan.tagline}
          <br />
          {plan.itemsPerMonth} items a month, up to {plan.maxPerBatch} per batch
        </ReviewRow>
        <ReviewRow label="Address" onEdit={() => router.push("/booking/address")} locked={busy}>
          {address.full}, {address.area}
          {address.landmark && <><br />{address.landmark}</>}
        </ReviewRow>
        <ReviewRow label="Details" onEdit={() => router.push("/booking/contact")} locked={busy}>
          {contact.firstName} {contact.lastName}
          <br />
          {contact.phone}
          <br />
          {contact.email}
        </ReviewRow>
      </div>

      <h2 className="font-display font-bold text-czysty-black text-lg mb-3">How many months?</h2>
      <div ref={box} className="glide glide-cards flex flex-col gap-2 mb-8">
        <span ref={pill} className="glide-pill" aria-hidden="true" />
        {MONTH_OPTIONS.map((opt) => {
          const active = choice === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              disabled={busy}
              onClick={() => dispatch({ type: "SET_CHECKOUT", checkout: { prepayMonths: opt.value, insurance: false } })}
              className="w-full rounded-2xl border-2 px-5 py-4 flex items-center justify-between gap-4 font-body text-base transition-all duration-200"
              style={{ borderColor: active ? "#085d33" : "#cfe0d4", background: active ? "#085d33" : "white" }}
            >
              <span className="font-medium" style={{ color: active ? "#fff" : "#022811" }}>{opt.label}</span>
              <span className="font-bold" style={{ color: active ? "#fff" : "#085d33" }}>{formatNaira(plan.price * opt.months)}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-baseline justify-between mb-4 font-body text-czysty-black">
        <span className="text-lg font-medium">Total to pay now</span>
        <span className="text-3xl font-extrabold">{formatNaira(total)}</span>
      </div>

      <button
        type="button"
        onClick={pay}
        disabled={busy}
        data-busy={busy || undefined}
        className="morph-bar w-full h-14 rounded-full font-display font-bold text-base text-czysty-cream bg-czysty-green"
      >
        <span ref={payFill} className="morph-bar__fill" aria-hidden="true" />
        <span className="morph-bar__label font-body">Pay {formatNaira(total)}</span>
      </button>
      <p aria-live="polite" className="font-body text-czysty-black text-[15px] text-center mt-3 empty:hidden">
        {status === "opening" ? "Opening the payment window…" : status === "checking" ? "Confirming your payment. Please keep this page open." : ""}
      </p>
      {error && <p role="alert" className="font-body text-red-700 text-[15px] text-center mt-3">{error}</p>}
      <p className="font-body text-czysty-muted text-sm text-center mt-4">
        Pay by card, bank transfer or USSD through Flutterwave.
      </p>
    </div>
  );
}

function ReviewRow({ label, onEdit, locked, children }: { label: string; onEdit: () => void; locked: boolean; children: React.ReactNode }) {
  return (
    <div className="px-5 py-4 flex items-start justify-between gap-4">
      <div className="min-w-0 font-body text-czysty-black text-base leading-relaxed break-words">
        <h2 className="text-czysty-muted text-sm">{label}</h2>
        {children}
      </div>
      <button
        type="button"
        onClick={onEdit}
        disabled={locked}
        aria-label={`Edit ${label.toLowerCase()}`}
        className="font-body font-medium text-czysty-green text-[15px] underline underline-offset-4 min-h-11 px-2 -mr-2 shrink-0 disabled:opacity-40"
      >
        Edit
      </button>
    </div>
  );
}
