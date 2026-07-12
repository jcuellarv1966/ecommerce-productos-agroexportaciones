import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';

let stripePromise = null;

export function useStripe() {
  const [stripe, setStripe] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

    if (!publishableKey) {
      setError(new Error('VITE_STRIPE_PUBLISHABLE_KEY no configurada'));
      return;
    }

    if (!stripePromise) {
      stripePromise = loadStripe(publishableKey);
    }

    stripePromise
      .then((instance) => {
        if (instance) setStripe(instance);
        else setError(new Error('No se pudo inicializar Stripe'));
      })
      .catch((err) => setError(err));
  }, []);

  return { stripe, error, ready: !!stripe };
}
