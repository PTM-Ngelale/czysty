// Types for the Flutterwave Standard inline checkout script
// (loaded by loadFlutterwave below)

export type FlutterwaveCustomer = {
  email: string;
  phone_number?: string;
  name?: string;
};

export type FlutterwaveCustomizations = {
  title: string;
  description?: string;
  logo?: string;
};

export type FlutterwaveCallbackResponse = {
  status: string;
  transaction_id: number;
  tx_ref: string;
  amount: number;
  currency: string;
};

export type FlutterwaveConfig = {
  public_key: string;
  tx_ref: string;
  amount: number;
  currency: string;
  payment_options?: string;
  customer: FlutterwaveCustomer;
  customizations?: FlutterwaveCustomizations;
  meta?: Record<string, string>;
  callback: (response: FlutterwaveCallbackResponse) => void;
  onclose: () => void;
};

declare global {
  interface Window {
    FlutterwaveCheckout?: (config: FlutterwaveConfig) => { close?: () => void } | undefined;
  }
}

let loading: Promise<NonNullable<Window['FlutterwaveCheckout']>> | null = null;

/** Loads Flutterwave's checkout script once. A failed load can be retried by calling this again. */
export function loadFlutterwave() {
  loading ??= new Promise<NonNullable<Window['FlutterwaveCheckout']>>((resolve, reject) => {
    if (window.FlutterwaveCheckout) return resolve(window.FlutterwaveCheckout);
    const script = document.createElement('script');
    const fail = () => {
      clearTimeout(timer);
      script.remove();
      loading = null;
      reject(new Error('Flutterwave did not load'));
    };
    const timer = setTimeout(fail, 30_000);
    script.src = 'https://checkout.flutterwave.com/v3.js';
    script.onerror = fail;
    script.onload = () => {
      if (!window.FlutterwaveCheckout) return fail();
      clearTimeout(timer);
      resolve(window.FlutterwaveCheckout);
    };
    document.head.appendChild(script);
  });
  return loading;
}
