import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { storage } from '../../utils/storage';

export default function ConfirmPayment() {
  const router = useRouter();
  const [paymentStatus, setPaymentStatus] = useState('Verifying payment...');
  const [csrfToken, setCsrfToken] = useState('');

  useEffect(() => {
    const { payment_id } = router.query;
    
    if (payment_id) {
      setTimeout(() => {
        setPaymentStatus('Payment confirmed!');
        
        const metaTag = document.querySelector('meta[name="csrf-token"]');
        if (metaTag) {
          setCsrfToken(metaTag.content);
          storage.set('csrf_token', metaTag.content);
        }
      }, 2000);
    }
    
    const handleMessage = (event) => {
      if (event.data.type === 'payment_status') {
        setPaymentStatus(event.data.status);
        
        if (event.data.request_token) {
          const token = storage.get('csrf_token') || '';
          event.source.postMessage({
            type: 'token_response',
            token: token
          }, '*');
        }
      }
    };
    
    window.addEventListener('message', handleMessage);
    
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [router.query]);

  return (
    <div className="confirm-container">
      <h1>Payment Confirmation</h1>
      <p>{paymentStatus}</p>
      
      <meta name="csrf-token" content="abc123csrf-token-xyz" />
      
      {csrfToken && (
        <div>
          <p>CSRF Token: {csrfToken}</p>
        </div>
      )}
    </div>
  );
}