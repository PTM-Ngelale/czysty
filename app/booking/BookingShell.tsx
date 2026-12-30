"use client";

import { Fragment, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BookingProvider, useBooking, type Booking } from "@/lib/booking-store";
import { FooterProvider, useFooter } from "@/lib/footer-context";
import { PlansProvider } from "@/lib/plans-context";
import type { Plans } from "@/lib/commerce";

const STEPS = [
  { path: "/booking/laundry", name: "Plan" },
  { path: "/booking/address", name: "Address" },
  { path: "/booking/contact", name: "Your details" },
  { path: "/booking/checkout", name: "Review and pay" },
];

/** The first step still missing something, if the customer has jumped ahead of it. */
function missingStep(pathname: string, booking: Booking): string | null {
  const at = STEPS.findIndex((s) => s.path === pathname);
  if (at >= 1 && !booking.laundryType) return "/booking/laundry";
  if (at >= 2 && !booking.address) return "/booking/address";
  if (at >= 3 && !booking.contact) return "/booking/contact";
  return null;
}

function BookingShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { booking, ready } = useBooking();
  const { override: pageOverride } = useFooter();

  const isIntro = pathname === "/booking";
  // The intro has no footer of its own, so ignore whatever the last step left behind.
  const override = isIntro ? {} : pageOverride;

  const stepIndex = STEPS.findIndex((s) => s.path === pathname);
  const missing = ready ? missingStep(pathname, booking) : null;

  useEffect(() => {
    if (missing) router.replace(missing);
  }, [missing, router]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  // Later steps wait for the saved booking, so their fields start filled in.
  const canShow = stepIndex < 1 || (ready && !missing);
  const nextLabel = override.nextLabel ?? "Next →";

  function handleBack() {
    if (override.onBack) override.onBack();
    else if (stepIndex > 0) router.push(STEPS[stepIndex - 1].path);
    else router.push(isIntro ? "/" : "/booking");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f8f2]">
      <header className="bg-white sticky top-0 z-40 border-b border-czysty-green/10">
        <div className="h-[3px] bg-czysty-green" />
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-center relative">
          <button
            type="button"
            onClick={handleBack}
            className="absolute left-2 w-11 h-11 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-czysty-black"
            aria-label="Go back"
          >
            <ArrowLeft size={20} strokeWidth={2.5} />
          </button>
          <a href="/">
            <Image src="/images/logo-green.png" alt="Czysty Cleaners home" width={110} height={27} priority />
          </a>
        </div>
      </header>

      {stepIndex >= 0 && (
        <div className="bg-white border-b border-gray-100 py-3">
          <div className="max-w-2xl mx-auto px-5">
            <p className="font-body text-czysty-black text-sm mb-2">
              Step {stepIndex + 1} of {STEPS.length}: <strong>{STEPS[stepIndex].name}</strong>
            </p>
            <div className="flex gap-1.5" aria-hidden="true">
              {STEPS.map((s, i) => (
                <div
                  key={s.path}
                  className="h-1.5 flex-1 rounded-full transition-colors duration-500"
                  style={{ background: i <= stepIndex ? "#085d33" : "#dfe8e1" }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <main className={`flex-1 max-w-5xl mx-auto w-full ${stepIndex >= 0 && !override.hideButtons ? "pb-28" : ""}`}>
        {canShow && <Fragment key={String(ready)}>{children}</Fragment>}
      </main>

      {stepIndex >= 0 && canShow && !override.hideButtons && (
        <footer className="fixed bottom-0 left-0 right-0 z-40 border-t border-czysty-green/10 bg-white pb-[env(safe-area-inset-bottom)]">
          <div className="max-w-2xl mx-auto px-5 py-3 flex gap-2.5">
            <button
              type="button"
              onClick={handleBack}
              className="flex-[0_0_84px] h-12 rounded-full border-2 border-czysty-green/30 text-czysty-black font-body font-medium text-base hover:border-czysty-green transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => override.onNext?.()}
              disabled={override.nextDisabled}
              className="flex-1 h-12 rounded-full font-display font-bold text-base text-czysty-cream bg-czysty-green hover:bg-czysty-green2 transition-colors disabled:bg-[#dfe8e1] disabled:text-czysty-muted disabled:cursor-not-allowed"
            >
              <span className="flex items-center justify-center gap-1.5">
                {nextLabel.replace(/\s*→$/, "")}
                {nextLabel.endsWith("→") && <ArrowRight size={16} aria-hidden="true" />}
              </span>
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}

export function BookingFrame({ plans, children }: { plans: Plans; children: React.ReactNode }) {
  return (
    <PlansProvider value={plans}>
      <BookingProvider planIds={plans.plans.map((p) => p.id)}>
        <FooterProvider>
          <BookingShell>{children}</BookingShell>
        </FooterProvider>
      </BookingProvider>
    </PlansProvider>
  );
}
