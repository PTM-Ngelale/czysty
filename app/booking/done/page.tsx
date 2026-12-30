"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleCheckBig, CircleX, Clock } from "lucide-react";
import { useBooking, type Booking } from "@/lib/booking-store";
import { ACCESS_LABELS, CZYSTY_WHATSAPP, formatNaira } from "@/lib/booking-catalog";
import type { SubscriptionSummary } from "@/lib/commerce";

type Status = "checking" | "paid" | "cancelled" | "unconfirmed";

/** Paystack sends the customer back here with ?subscription=<reference>. */
export default function BookingDonePage() {
  const { booking, ready, dispatch } = useBooking();
  const [status, setStatus] = useState<Status>("checking");
  const [reference, setReference] = useState("");
  const [paid, setPaid] = useState<{ summary: SubscriptionSummary; booking: Booking } | null>(null);

  useEffect(() => {
    if (!ready || status !== "checking") return;
    const params = new URLSearchParams(window.location.search);
    // Paystack adds its own "reference" too, but ours is the one Commerce knows.
    const ref = params.get("subscription") ?? "";
    const cancelled = params.has("cancelled");
    setReference(ref);
    if (!ref) {
      setStatus(cancelled ? "cancelled" : "unconfirmed");
      return;
    }

    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const { contact, address } = booking;

    async function check(attempt: number) {
      let summary: SubscriptionSummary | null = null;
      try {
        const res = await fetch("/api/payment/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reference: ref,
            contact,
            address: address && {
              full: `${address.full}, ${address.area}`,
              landmark: address.landmark,
              access: ACCESS_LABELS[address.accessPermission],
            },
          }),
        });
        if (res.ok) summary = await res.json();
      } catch {
        // Our check failed, not the payment. Commerce also hears from Paystack directly.
      }
      if (stopped) return;
      if (summary?.paid) {
        setPaid({ summary, booking });
        setStatus("paid");
        dispatch({ type: "RESET" }); // going back can't lead to paying twice
      } else if (cancelled) setStatus("cancelled");
      else if (attempt < 4) timer = setTimeout(() => check(attempt + 1), 3000);
      else setStatus("unconfirmed");
    }
    check(1);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
    // Runs once, when the saved booking has been read back.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (status === "checking") {
    return (
      <Shell icon={<Clock size={56} className="mx-auto mb-5 text-czysty-green" aria-hidden="true" />} title="Checking your payment">
        <p className="font-body text-czysty-black text-base leading-relaxed">Please keep this page open. It takes a few seconds.</p>
      </Shell>
    );
  }

  if (status === "cancelled") {
    return (
      <Shell icon={<CircleX size={56} className="mx-auto mb-5 text-czysty-green" aria-hidden="true" />} title="Payment cancelled">
        <p className="font-body text-czysty-black text-base leading-relaxed mb-8">You haven&apos;t been charged. Your details are still saved.</p>
        <Link href="/booking/checkout" className="czysty-btn czysty-btn-primary rounded-full w-full">Try again</Link>
        <Link href="/" className="czysty-btn czysty-btn-green-outline rounded-full w-full mt-3">Back to home</Link>
      </Shell>
    );
  }

  const lines = paid
    ? [
        "Hi Czysty! I just booked and paid online.",
        "",
        ...(paid.booking.contact ? [`Name: ${paid.booking.contact.firstName} ${paid.booking.contact.lastName}`, `Phone: ${paid.booking.contact.phone}`] : []),
        ...(paid.booking.address ? [`Address: ${paid.booking.address.full}, ${paid.booking.address.area}`] : []),
        `Plan: ${paid.summary.plan_name}`,
        `Months: ${paid.summary.months}`,
        `Total: ${formatNaira(paid.summary.total_kobo / 100)}`,
        `Payment ref: ${reference}`,
        "Please confirm. Thank you!",
      ]
    : ["Hi Czysty! I paid online, but the site is still checking my payment.", "", `Payment ref: ${reference || "not shown"}`, "Please confirm. Thank you!"];
  const email = paid?.booking.contact?.email;

  return (
    <Shell
      icon={
        paid ? (
          <CircleCheckBig size={56} className="mx-auto mb-5 text-czysty-green" aria-hidden="true" />
        ) : (
          <Clock size={56} className="mx-auto mb-5 text-czysty-green" aria-hidden="true" />
        )
      }
      title={paid ? "Payment confirmed" : "We're checking your payment"}
    >
      <p className="font-body text-czysty-black text-base leading-relaxed mb-3">
        {paid ? (
          <>
            Your {paid.summary.plan_name} is booked.
            {email && <> We&apos;ll send a receipt to <strong className="break-all">{email}</strong>.</>}
          </>
        ) : (
          <>We couldn&apos;t confirm it straight away. <strong>If you paid, please don&apos;t pay again.</strong> Send us the message below and we&apos;ll sort it out.</>
        )}
      </p>
      {reference && <p className="font-body text-czysty-muted text-sm mb-8 break-all">Payment ref: {reference}</p>}
      <a href={`https://wa.me/${CZYSTY_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`} className="czysty-btn czysty-btn-primary rounded-full w-full">
        Message us on WhatsApp
      </a>
      <Link href="/" className="czysty-btn czysty-btn-green-outline rounded-full w-full mt-3">Back to home</Link>
    </Shell>
  );
}

function Shell({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-md mx-auto px-5 py-14 text-center" role="status">
      {icon}
      <h1 className="step-heading mb-4">{title}</h1>
      {children}
    </div>
  );
}
