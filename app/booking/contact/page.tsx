'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useBooking } from '@/lib/booking-store';
import { useFooter } from '@/lib/footer-context';
import { StepHeader, FieldLabel, FIELD_CLASS } from '@/components/BookingStepHeader';

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const isPhone = (v: string) => /^(\+?234|0)[789]\d{9}$/.test(v.replace(/[\s()-]/g, ''));

type Field = 'firstName' | 'lastName' | 'phone' | 'email';

const FIELDS: { id: Field; label: string; type: string; autoComplete: string; placeholder?: string; ok: (v: string) => boolean; error: string }[] = [
  { id: 'firstName', label: 'First name', type: 'text', autoComplete: 'given-name', ok: v => !!v.trim(), error: 'Enter a first name' },
  { id: 'lastName', label: 'Last name', type: 'text', autoComplete: 'family-name', ok: v => !!v.trim(), error: 'Enter a last name' },
  { id: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', placeholder: '0812 345 6789', ok: isPhone, error: 'Enter a Nigerian mobile number, like 0812 345 6789' },
  { id: 'email', label: 'Email address', type: 'email', autoComplete: 'email', placeholder: 'you@example.com', ok: isEmail, error: 'Enter a valid email address, like you@example.com' },
];

export default function ContactPage() {
  const router = useRouter();
  const { booking, dispatch } = useBooking();
  const { setOverride } = useFooter();

  const saved = booking.contact;
  const [forSomeoneElse, setForSomeoneElse] = useState(saved?.bookingForSomeoneElse ?? false);
  // The knob's squash plays only after a flip, not when the page loads.
  const [flipped, setFlipped] = useState(false);
  const [values, setValues] = useState<Record<Field, string>>({
    firstName: saved?.firstName ?? '',
    lastName: saved?.lastName ?? '',
    phone: saved?.phone ?? '',
    email: saved?.email ?? '',
  });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});

  useEffect(() => {
    setOverride({
      onNext: () => {
        const bad = FIELDS.find(f => !f.ok(values[f.id]));
        if (bad) {
          setTouched({ firstName: true, lastName: true, phone: true, email: true });
          document.getElementById(bad.id)?.focus();
          return;
        }
        dispatch({
          type: 'SET_CONTACT',
          contact: {
            bookingForSomeoneElse: forSomeoneElse,
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            phone: values.phone.trim(),
            email: values.email.trim(),
          },
        });
        router.push('/booking/checkout');
      },
      onBack: () => router.push('/booking/address'),
    });
  }, [values, forSomeoneElse, dispatch, router, setOverride]);

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      <StepHeader title="Your details" subtitle="We send your receipt here and call about your laundry." />

      <button
        type="button"
        role="switch"
        aria-checked={forSomeoneElse}
        onClick={() => { setForSomeoneElse(v => !v); setFlipped(true); }}
        className="flex items-center gap-3 mb-6 w-full rounded-2xl border-2 px-5 py-4 text-left transition-colors duration-200"
        style={{ borderColor: forSomeoneElse ? '#085d33' : '#cfe0d4', background: forSomeoneElse ? '#f0faf3' : 'white' }}
      >
        <span className="czy-switch" data-touched={flipped || undefined} aria-hidden="true" />
        <span className="font-body text-czysty-black text-base">I&apos;m booking for someone else</span>
      </button>
      {forSomeoneElse && (
        <p className="font-body text-czysty-black text-[15px] mb-5 -mt-2">
          Enter their name and phone number. The receipt goes to the email you put below.
        </p>
      )}

      <div className="grid sm:grid-cols-2 gap-x-3 gap-y-5">
        {FIELDS.map(f => {
          const bad = touched[f.id] && !f.ok(values[f.id]);
          return (
            <div key={f.id} className={f.id === 'phone' || f.id === 'email' ? 'sm:col-span-2' : ''}>
              <FieldLabel htmlFor={f.id} required>
                {forSomeoneElse ? (f.id === 'email' ? 'Email for the receipt' : `Their ${f.label.toLowerCase()}`) : f.label}
              </FieldLabel>
              <input
                id={f.id}
                type={f.type}
                autoComplete={forSomeoneElse && f.id !== 'email' ? 'off' : f.autoComplete}
                value={values[f.id]}
                onChange={e => setValues(v => ({ ...v, [f.id]: e.target.value }))}
                onBlur={() => values[f.id] && setTouched(t => ({ ...t, [f.id]: true }))}
                placeholder={f.placeholder}
                aria-invalid={!!bad}
                aria-describedby={bad ? `${f.id}-error` : undefined}
                className={FIELD_CLASS}
              />
              {bad && <p id={`${f.id}-error`} className="text-red-700 text-sm mt-1 font-body">{f.error}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
