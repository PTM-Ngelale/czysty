'use client';

import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';
import {
  calcBasePrice,
  calcExtraTaskPrice,
  SUPPLIES_FEE,
  LAUNDRY_PACKAGE_PRICE,
  LAUNDRY_OPTIONS,
  HOME_OPTIONS,
} from './booking-catalog';

// Alias for backward compat
const SPACE_OPTIONS = HOME_OPTIONS;

// ─── Types ────────────────────────────────────────────────────────────────────

export type BookingType = 'self' | 'gift';

export type BookingService = {
  cleaningType: string | null;        // primary service id
  additionalServices: string[];       // standalone add-on ids
};

export type BookingSpace = {
  description: string;                // home type e.g. 'student', 'self-contained', '1-bed', 'laundry'
  bringSupplies: boolean;             // true = team brings supplies (+₦2,500)
};

export type BookingAddress = {
  full: string;
  landmark: string;
  accessPermission: 'access_code' | 'call_gate' | 'none';
  transportFee: number;
  area: string;
};

export type BookingSchedule = {
  preferredStaff: string | null;
  preferredGender: 'male' | 'female' | null;
  date: string;
  arrivalWindow: string;
  frequency: string;
  frequencyLabel: string;
};

export type ExtraTaskSelection = {
  taskId: string;
  quantity: number;
  frequency: string;
};

export type BookingFullPicture = {
  notes: string;
  additionalStaff: number;
};

export type BookingContact = {
  bookingForSomeoneElse: boolean;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
};

export type BookingCheckout = {
  prepayMonths: 0 | 2 | 3;
  insurance: boolean;
};

export type Booking = {
  bookingType: BookingType | null;
  laundryType: string | null;
  service: BookingService;
  space: BookingSpace | null;
  address: BookingAddress | null;
  schedule: BookingSchedule | null;
  extraTasks: ExtraTaskSelection[];
  fullPicture: BookingFullPicture;
  contact: BookingContact | null;
  checkout: BookingCheckout;
};

export type BookingTotals = {
  noOfBookings: number;
  basePrice: number;
  extraTasksPrice: number;
  discount: number;
  transportFee: number;
  totalPayable: number;
  durationHrs: number;
  staffCount: number;
};

// ─── State & actions ──────────────────────────────────────────────────────────

const defaultBooking: Booking = {
  bookingType: null,
  laundryType: null,
  service: { cleaningType: null, additionalServices: [] },
  space: null,
  address: null,
  schedule: null,
  extraTasks: [],
  fullPicture: { notes: '', additionalStaff: 0 },
  contact: null,
  checkout: { prepayMonths: 0, insurance: false },
};

type Action =
  | { type: 'SET_BOOKING_TYPE'; bookingType: BookingType }
  | { type: 'SET_LAUNDRY_TYPE'; laundryType: string }
  | { type: 'SET_SERVICE'; service: BookingService }
  | { type: 'SET_SPACE'; space: BookingSpace }
  | { type: 'SET_ADDRESS'; address: BookingAddress }
  | { type: 'SET_SCHEDULE'; schedule: BookingSchedule }
  | { type: 'SET_EXTRA_TASKS'; extraTasks: ExtraTaskSelection[] }
  | { type: 'SET_FULL_PICTURE'; fullPicture: BookingFullPicture }
  | { type: 'SET_CONTACT'; contact: BookingContact }
  | { type: 'SET_CHECKOUT'; checkout: BookingCheckout }
  | { type: 'RESTORE'; booking: Booking }
  | { type: 'RESET' };

function bookingReducer(state: Booking, action: Action): Booking {
  switch (action.type) {
    case 'SET_BOOKING_TYPE': return { ...state, bookingType: action.bookingType };
    case 'SET_LAUNDRY_TYPE': return { ...state, laundryType: action.laundryType };
    case 'SET_SERVICE':      return { ...state, service: action.service };
    case 'SET_SPACE':        return { ...state, space: action.space };
    case 'SET_ADDRESS':      return { ...state, address: action.address };
    case 'SET_SCHEDULE':     return { ...state, schedule: action.schedule };
    case 'SET_EXTRA_TASKS':  return { ...state, extraTasks: action.extraTasks };
    case 'SET_FULL_PICTURE': return { ...state, fullPicture: action.fullPicture };
    case 'SET_CONTACT':      return { ...state, contact: action.contact };
    case 'SET_CHECKOUT':     return { ...state, checkout: action.checkout };
    case 'RESTORE':          return action.booking;
    case 'RESET':            return defaultBooking;
    default:                 return state;
  }
}

// ─── Totals calculation ───────────────────────────────────────────────────────

export function calcTotals(booking: Booking): BookingTotals {
  const { bookingType, service, space, address, extraTasks, fullPicture, checkout } = booking;

  const isLaundry     = bookingType === 'gift';
  const spaceValue    = space?.description ?? '';
  const laundryOption = LAUNDRY_OPTIONS.find(o => o.id === booking.laundryType);
  const basePrice     = isLaundry
    ? (laundryOption?.price ?? LAUNDRY_PACKAGE_PRICE)
    : calcBasePrice(service.cleaningType, spaceValue);
  const suppliesFee   = !isLaundry && space?.bringSupplies ? SUPPLIES_FEE : 0;
  const extraPrice    = isLaundry ? 0 : extraTasks.reduce(
    (sum, t) => sum + calcExtraTaskPrice(t.taskId, t.quantity),
    0,
  );

  const subtotal       = basePrice + suppliesFee + extraPrice;
  const noOfBookings   = checkout.prepayMonths > 0 ? checkout.prepayMonths : 1;
  const discount       = 0;
  const transportFee   = address?.transportFee ?? 0;
  const totalPayable   = subtotal * noOfBookings - discount + transportFee;

  const spaceOption    = SPACE_OPTIONS.find(s => s.value === spaceValue);
  const durationHrs    = spaceOption?.durationHrs ?? 0;
  const staffCount     = 1 + (fullPicture.additionalStaff ?? 0);

  return {
    noOfBookings,
    basePrice: subtotal,
    extraTasksPrice: extraPrice,
    discount,
    transportFee,
    totalPayable,
    durationHrs,
    staffCount,
  };
}

// ─── Context ──────────────────────────────────────────────────────────────────

type BookingContextType = {
  booking: Booking;
  totals: BookingTotals;
  /** False until the saved booking (if any) has been read back. */
  ready: boolean;
  dispatch: React.Dispatch<Action>;
};

// Kept for this tab only, so a refresh doesn't lose the booking and closing the tab clears it.
const STORAGE_KEY = 'czysty-booking';

function readSavedBooking(planIds: string[]): Booking | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    if (!saved || typeof saved !== 'object') return null;
    const booking: Booking = { ...defaultBooking, ...saved };
    if (!booking.laundryType || !planIds.includes(booking.laundryType)) booking.laundryType = null;
    return booking;
  } catch {
    return null;
  }
}

const BookingContext = createContext<BookingContextType | null>(null);

export function BookingProvider({ planIds, children }: { planIds: string[]; children: React.ReactNode }) {
  const [booking, dispatch] = useReducer(bookingReducer, defaultBooking);

  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = readSavedBooking(planIds);
    if (saved) dispatch({ type: 'RESTORE', booking: saved });
    setReady(true);
    // Only on arrival: the plans don't change while the page is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(booking)); } catch {}
  }, [ready, booking]);

  const totals = calcTotals(booking);

  return (
    <BookingContext.Provider value={{ booking, totals, ready, dispatch }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
}
