'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import { useBooking } from '@/lib/booking-store';
import { useFooter } from '@/lib/footer-context';
import { useGlidePill } from '@/components/motion/useGlidePill';
import { StepHeader } from '@/components/BookingStepHeader';
import { usePlans } from '@/lib/plans-context';
import { LAUNDRY_TERMS, formatNaira } from '@/lib/booking-catalog';

export default function LaundryPage() {
  const router = useRouter();
  const { booking, dispatch } = useBooking();
  const { plans } = usePlans();
  const { setOverride } = useFooter();
  const [selected, setSelected] = useState<string | null>(booking.laundryType);
  const { box, pill } = useGlidePill<HTMLDivElement>(selected);

  // The home page's plan buttons link here with ?plan=
  useEffect(() => {
    const plan = new URLSearchParams(window.location.search).get('plan');
    if (plans.some(o => o.id === plan)) setSelected(plan);
  }, [plans]);

  useEffect(() => {
    setOverride({
      nextDisabled: !selected,
      nextLabel: selected ? 'Agree and continue →' : 'Pick a plan',
      onNext: () => {
        dispatch({ type: 'SET_BOOKING_TYPE', bookingType: 'gift' });
        dispatch({ type: 'SET_LAUNDRY_TYPE', laundryType: selected! });
        router.push('/booking/address');
      },
      onBack: () => router.push('/booking'),
    });
  }, [selected, dispatch, router, setOverride]);

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      <StepHeader title="Pick your laundry plan" subtitle="Plans are paid monthly. Please read the terms below the plans before you continue." />

      <div ref={box} className="glide glide-cards flex flex-col gap-3 mb-8">
        <span ref={pill} className="glide-pill" aria-hidden="true" />
        {plans.map(plan => {
          const active = selected === plan.id;
          return (
            <button
              key={plan.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(plan.id)}
              className="w-full text-left rounded-2xl border-2 p-5 transition-all duration-200 active:scale-[0.99]"
              style={{ borderColor: active ? '#085d33' : '#cfe0d4', background: active ? '#085d33' : 'white' }}
            >
              <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-display font-extrabold text-lg leading-tight" style={{ color: active ? '#fff' : '#022811' }}>
                  {plan.planName}
                </span>
                <span className="font-body font-bold text-xl" style={{ color: active ? '#fff' : '#085d33' }}>
                  {formatNaira(plan.price)}<span className="font-normal text-sm"> a month</span>
                </span>
              </span>
              <span className="block font-body font-medium text-[15px] mt-0.5 mb-3" style={{ color: active ? '#c9edd1' : '#085d33' }}>
                {plan.tagline}
              </span>
              <span className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5">
                {plan.features.map(f => (
                  <span key={f} className="flex items-start gap-2 font-body text-[15px]" style={{ color: active ? '#f4fbf5' : '#022811' }}>
                    <Check size={16} className="mt-1 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                    {f}
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <h2 className="font-display font-bold text-czysty-black text-lg mb-3">Terms and conditions</h2>
      <ul className="space-y-2.5 mb-4">
        {LAUNDRY_TERMS.map(term => (
          <li key={term} className="flex items-start gap-2.5 font-body text-czysty-black/80 text-[15px] leading-relaxed">
            <span className="w-1.5 h-1.5 rounded-full bg-czysty-green mt-[9px] shrink-0" />
            {term}
          </li>
        ))}
      </ul>
      <p className="font-body text-czysty-muted text-sm">By continuing you agree to these terms.</p>
    </div>
  );
}
