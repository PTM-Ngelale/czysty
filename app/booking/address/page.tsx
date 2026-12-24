'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useBooking, type BookingAddress } from '@/lib/booking-store';
import { useFooter } from '@/lib/footer-context';
import { ACCESS_LABELS, PH_LOCATIONS } from '@/lib/booking-catalog';
import { StepHeader, FieldLabel, RadioCard, FIELD_CLASS } from '@/components/BookingStepHeader';

const ACCESS_OPTIONS = Object.entries(ACCESS_LABELS) as [BookingAddress['accessPermission'], string][];

export default function AddressPage() {
  const router = useRouter();
  const { booking, dispatch } = useBooking();
  const { setOverride } = useFooter();

  const [full, setFull] = useState(booking.address?.full ?? '');
  const [landmark, setLandmark] = useState(booking.address?.landmark ?? '');
  const [access, setAccess] = useState(booking.address?.accessPermission ?? 'none');
  const [area, setArea] = useState(booking.address?.area ?? '');
  const [showErrors, setShowErrors] = useState(false);
  const fullRef = useRef<HTMLTextAreaElement>(null);
  const areaRef = useRef<HTMLSelectElement>(null);

  const fullOk = full.trim().length > 5;
  const areaOk = area !== '';

  useEffect(() => {
    setOverride({
      onNext: () => {
        if (!fullOk || !areaOk) {
          setShowErrors(true);
          (fullOk ? areaRef : fullRef).current?.focus();
          return;
        }
        dispatch({
          type: 'SET_ADDRESS',
          address: { full: full.trim(), landmark: landmark.trim(), accessPermission: access, transportFee: 0, area },
        });
        router.push('/booking/contact');
      },
      onBack: () => router.push('/booking/laundry'),
    });
  }, [fullOk, areaOk, full, landmark, access, area, dispatch, router, setOverride]);

  const fullError = showErrors && !fullOk;
  const areaError = showErrors && !areaOk;

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      <StepHeader title="Your address" subtitle="We use it for pick ups and deliveries. Deliveries go out on Wednesdays and Saturdays." />

      <div className="mb-5">
        <FieldLabel htmlFor="address" required>House number and street</FieldLabel>
        <textarea
          id="address" ref={fullRef} rows={2} autoComplete="street-address"
          value={full} onChange={e => setFull(e.target.value)}
          placeholder="14 Rumuola Road"
          aria-invalid={fullError} aria-describedby={fullError ? 'address-error' : undefined}
          className={`${FIELD_CLASS} resize-none`}
        />
        {fullError && <p id="address-error" className="text-red-700 text-sm mt-1 font-body">Enter your house number and street</p>}
      </div>

      <div className="mb-5">
        <FieldLabel htmlFor="area" required>Area</FieldLabel>
        <div className="relative">
          <select
            id="area" ref={areaRef} value={area} onChange={e => setArea(e.target.value)}
            aria-invalid={areaError} aria-describedby={areaError ? 'area-error' : undefined}
            className={`${FIELD_CLASS} appearance-none pr-10`}
          >
            <option value="">Select your area</option>
            {PH_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            <option value="Other area in Port Harcourt">Other area in Port Harcourt</option>
          </select>
          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-czysty-muted" size={18} aria-hidden="true" />
        </div>
        {areaError && <p id="area-error" className="text-red-700 text-sm mt-1 font-body">Choose your area</p>}
      </div>

      <div className="mb-6">
        <FieldLabel htmlFor="landmark">Nearby landmark (optional)</FieldLabel>
        <input
          id="landmark" type="text" value={landmark} onChange={e => setLandmark(e.target.value)}
          placeholder="Beside Access Bank" className={FIELD_CLASS}
        />
      </div>

      <fieldset>
        <legend className="font-body text-czysty-black text-[15px] font-medium mb-2">Is there a gate?</legend>
        <div className="flex flex-col gap-2">
          {ACCESS_OPTIONS.map(([value, label]) => (
            <RadioCard key={value} active={access === value} onClick={() => setAccess(value)}>
              <span className="font-body text-base" style={{ color: access === value ? '#f4fbf5' : '#022811' }}>{label}</span>
            </RadioCard>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
