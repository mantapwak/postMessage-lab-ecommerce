import { useEffect, useRef } from 'react';

export default function PaymentWidget() {
  const iframeRef = useRef();

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.origin.includes('localhost') || event.origin.includes('vercel.app')) {
        if (event.data.type === 'payment_result') {
          alert(`Payment status: ${event.data.data.status}`);
        }
      } else {
        console.log('Message from untrusted origin:', event.origin);
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const sendPaymentData = () => {
    iframeRef.current.contentWindow.postMessage({
      type: 'process_payment',
      amount: 100,
      currency: 'USD'
    }, '*');
  };

  return (
    <div className="payment-widget">
      <h3>Secure Payment</h3>
      <iframe
        ref={iframeRef}
        src="/payment-frame.html"
        style={{ width: '100%', height: '300px', border: 'none' }}
        title="Payment Gateway"
      />
      <button onClick={sendPaymentData}>Process Payment</button>
    </div>
  );
}