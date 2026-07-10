import { useState, useEffect, useCallback, useRef } from 'react';

export function useCulqi() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  const scriptRef = useRef(null);

  useEffect(() => {
    if (window.Culqi) {
      setReady(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://js.culqi.com/checkout-js';
    script.async = true;
    script.onload = () => setReady(true);
    script.onerror = () => setError(new Error('No se pudo cargar Culqi JS'));
    scriptRef.current = script;
    document.body.appendChild(script);

    return () => {
      if (scriptRef.current && document.body.contains(scriptRef.current)) {
        document.body.removeChild(scriptRef.current);
      }
    };
  }, []);

  const openCheckout = useCallback(({ amount, currency, email, description, orderId, onToken, onError }) => {
    if (!window.Culqi) {
      onError?.(new Error('Culqi no está cargado'));
      return;
    }

    window.Culqi.checkout({
      settings: {
        title: 'AgroAncash',
        currency: currency || 'USD',
        description: description || `Orden ${orderId?.slice(0, 8) || ''}`,
        amount,
      },
      onSuccess: (token) => {
        onToken?.(token);
      },
      onError: (err) => {
        onError?.(err);
      },
    });
  }, []);

  return { ready, error, openCheckout };
}
