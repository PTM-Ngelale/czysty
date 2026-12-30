"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useGlidePill } from "@/components/motion/useGlidePill";
import { useFakeProgress } from "@/components/motion/useFakeProgress";
import { StepHeader } from "@/components/BookingStepHeader";
import { useBooking } from "@/lib/booking-store";
import { useFooter } from "@/lib/footer-context";
import { usePlans } from "@/lib/plans-context";
import { COMMERCE_API } from "@/lib/commerce";
import { ACCESS_LABELS, formatNaira } from "@/lib/booking-catalog";

const MONTH_OPTIONS = [
  { value: 0 as const, months: 1, label: "1 month" },
  { value: 2 as const, months: 2, label: "2 months" },
  { value: 3 as const, months: 3, label: "3 months" },
];

const NOT_CHARGED = "The payment page didn't open. Check your internet and try again. You haven't been charged.";

export default function CheckoutPage() {
  const router = useRouter();
  const { booking, dispatch } = useBooking();
  const { plans, maxMonths } = usePlans();
  const { setOverride } = useFooter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const choice = booking.checkout.prepayMonths;
  const months = Math.min(choice || 1, maxMonths);
  const plan = plans.find((p) => p.id === booking.laundryType);
  const total = (plan?.price ?? 0) * months;
  const { box, pill } = useGlidePill<HTMLDivElement>(choice);
  const payFill = useFakeProgress(busy, 3000);

  useEffect(() => {
    setOverride({ hideButtons: true, onBack: () => router.push("/booking/contact") });
  }, [router, setOverride]);

  useEffect(() => {
    // Coming back from Paystack with the browser's back button can restore this page mid-payment.
    const restored = (e: PageTransitionEvent) => e.persisted && setBusy(false);
    window.addEventListener("pageshow", restored);
    return () => window.removeEventListener("pageshow", restored);
  }, []);

  if (!plan || !booking.contact || !booking.address) return null;
  const { contact, address } = booking;

  async function pay() {
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${COMMERCE_API}/subscriptions/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan_id: plan!.id,
          months,
          customer_name: `${contact.firstName} ${contact.lastName}`.trim(),
          customer_phone: contact.phone,
          customer_email: contact.email,
          address: `${address.full}, ${address.area}`,
          notes: [
            address.landmark && `Landmark: ${address.landmark}`,
            `Gate: ${ACCESS_LABELS[address.accessPermission]}`,
            contact.bookingForSomeoneElse && "Booked by someone else; the email is theirs",
          ].filter(Boolean).join(". "),
          return_url: `${window.location.origin}/booking/done`,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setBusy(false);
        setError(data.error || NOT_CHARGED);
        return;
      }
      window.location.href = data.url;
    } catch {
      setBusy(false);
      setError(NOT_CHARGED);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      <StepHeader title="Review and pay" />

      <div className="bg-white rounded-2xl border border-czysty-green/15 divide-y divide-czysty-green/10 mb-8">
        <ReviewRow label="Plan" onEdit={() => router.push("/booking/laundry")} locked={busy}>
          <strong>{plan.planName}</strong>
          {plan.tagline && `, ${plan.tagline}`}
          {plan.itemsPerMonth && <><br />{plan.itemsPerMonth} items a month{plan.maxPerBatch ? `, up to ${plan.maxPerBatch} per batch` : ""}</>}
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
        {MONTH_OPTIONS.filter((o) => o.months <= maxMonths).map((opt) => {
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
        {busy ? "Opening the payment page…" : ""}
      </p>
      {error && <p role="alert" className="font-body text-red-700 text-[15px] text-center mt-3">{error}</p>}
      <p className="font-body text-czysty-muted text-sm text-center mt-4">
        Pay by card, bank transfer or USSD through Paystack.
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
