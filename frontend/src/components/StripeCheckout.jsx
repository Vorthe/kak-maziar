import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useRef, useState } from 'react';

const StripeCheckout = ({ clientSecret, onSuccess, onClose }) => {
  const [stripe, setStripe] = useState(null);
  const [elements, setElements] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const paymentElementRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let paymentElement = null;

    const initialize = async () => {
      setError('');

      const publishableKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;

      if (!publishableKey) {
        setError('Stripe publishable key is missing. Set VITE_STRIPE_PUBLIC_KEY.');
        return;
      }

      const loadedStripe = await loadStripe(publishableKey);

      if (cancelled) return;

      if (!loadedStripe) {
        setError('Stripe failed to load. Please check your connection and try again.');
        return;
      }

      const elements = loadedStripe.elements({ clientSecret });
      paymentElement = elements.create('payment');

      if (paymentElementRef.current) {
        paymentElement.mount(paymentElementRef.current);
      }

      if (cancelled) return;

      setStripe(loadedStripe);
      setElements(elements);
    };

    initialize();

    return () => {
      cancelled = true;

      if (paymentElement) {
        paymentElement.destroy();
      }
    };
  }, [clientSecret]);

  const handlePay = async () => {
    if (!stripe || !elements) return;

    setProcessing(true);
    setError('');

    const { error } = await stripe.confirmPayment({
      clientSecret,
      elements,
      confirmParams: {
        return_url: `${window.location.origin}${window.location.pathname}`,
      },
    });

    if (error) {
      setError(error.message || 'Payment failed. Please try again.');
      setProcessing(false);
      return;
    }

    onSuccess?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stripe-checkout-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="card w-full max-w-md">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="stripe-checkout-title" className="text-xl font-semibold">
            Complete payment
          </h2>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close payment modal"
              className="text-2xl leading-none text-[#6B5A4A] hover:text-[#3E2723]"
            >
              ×
            </button>
          )}
        </div>

        <div ref={paymentElementRef} className="min-h-[120px]" />

        {error && (
          <p className="mt-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handlePay}
          disabled={!stripe || !elements || processing}
          className="btn-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {processing ? 'Processing...' : !stripe || !elements ? 'Loading...' : 'Pay Now'}
        </button>
      </div>
    </div>
  );
};

export default StripeCheckout;