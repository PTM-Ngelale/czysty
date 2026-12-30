'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useBooking, type BookingType } from '@/lib/booking-store';
import { Sparkles, WashingMachine, ArrowRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cheapestPrice } from '@/lib/commerce';
import { usePlans } from '@/lib/plans-context';
import { CLEANING_QUOTE_WHATSAPP_URL, formatNaira } from '@/lib/booking-catalog';

// Cleaning is quoted on WhatsApp now — that card opens a chat instead of the booking flow.
const CARDS: { type: BookingType; Icon: LucideIcon; title: string; sub: string; route: string; external?: boolean }[] = [
  {
    type:  'gift',
    Icon:  WashingMachine,
    title: 'Laundry',
    sub:   '', // filled in with the cheapest plan
    route: '/booking/laundry',
  },
  {
    type:  'self',
    Icon:  Sparkles,
    title: 'Cleaning',
    sub:   'Home and office. Get a quote on WhatsApp.',
    route: CLEANING_QUOTE_WHATSAPP_URL,
    external: true,
  },
];

export default function BookingIntroPage() {
  const router = useRouter();
  const { dispatch } = useBooking();
  const { plans } = usePlans();

  // Reset state every time the user lands on the intro page
  useEffect(() => {
    dispatch({ type: 'RESET' });
  }, [dispatch]);

  function select(card: typeof CARDS[number]) {
    if (card.external) {
      window.location.href = card.route;
      return;
    }
    dispatch({ type: 'SET_BOOKING_TYPE', bookingType: card.type });
    router.push(card.route);
  }

  return (
    <div className="min-h-[calc(100vh-56px)] flex flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-lg">
        <h1
          className="font-display font-extrabold text-czysty-black uppercase leading-[0.95] mb-10 text-center"
          style={{ fontSize: 'clamp(2.5rem, 9vw, 3.5rem)' }}
        >
          HOW CAN
          <br />
          WE <span className="text-czysty-green">HELP?</span>
        </h1>

        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 mb-8">
          {CARDS.map(card => (
            <button
              key={card.type}
              onClick={() => select(card)}
              className="group relative text-left bg-white rounded-2xl border-2 border-transparent hover:border-czysty-green p-4 sm:p-5 transition-all duration-200 hover:shadow-md active:scale-[0.98]"
              style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}
            >
              <card.Icon size={30} className="mb-3 text-czysty-green" />
              <p className="font-display font-extrabold text-czysty-black text-base sm:text-lg leading-tight mb-1.5 break-words">
                {card.title}
              </p>
              <p className="font-body text-czysty-black/80 text-[15px] leading-snug mb-4">
                {card.sub || `Monthly plans from ${formatNaira(cheapestPrice(plans))}.`}
              </p>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center group-hover:bg-czysty-green transition-colors duration-200"
                style={{ background: '#022811' }}
              >
                <ArrowRight size={14} stroke="#f4fbf5" strokeWidth={2.5} />
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-4 mt-2">
          {['Pay by card, transfer or USSD', 'Receipt by email'].map(t => (
            <span key={t} className="flex items-center gap-1.5 font-body text-czysty-muted text-sm">
              <span className="w-1 h-1 rounded-full bg-czysty-green/60" />
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
