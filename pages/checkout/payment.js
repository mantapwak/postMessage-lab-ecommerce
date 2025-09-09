import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Payment() {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  useEffect(() => {
    const { redirect, payment_id } = router.query;
    
    if (redirect && typeof window !== 'undefined') {
      try {
        const redirectUrl = new URL(redirect);
        
        if (redirectUrl.hostname.endsWith('trusted-payment.com') || 
            redirectUrl.hostname === 'localhost') {
          localStorage.setItem('last_payment', JSON.stringify({
            method: paymentMethod,
            timestamp: new Date().toISOString()
          }));
          
          window.location = redirect;
        }
      } catch (e) {
        console.error('Invalid redirect URL');
      }
    }
  }, [router.query, paymentMethod]);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Payment processed successfully!');
    router.push('/checkout/confirm?payment_id=12345');
  };

  return (
    <div className="payment-container">
      <h1>Payment</h1>
      
      <form onSubmit={handleSubmit}>
        <div>
          <label>Payment Method:</label>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <option value="credit_card">Credit Card</option>
            <option value="paypal">PayPal</option>
            <option value="bank_transfer">Bank Transfer</option>
          </select>
        </div>
        
        {paymentMethod === 'credit_card' && (
          <>
            <div>
              <label>Card Number:</label>
              <input 
                type="text" 
                value={cardNumber} 
                onChange={(e) => setCardNumber(e.target.value)} 
                placeholder="1234 5678 9012 3456" 
              />
            </div>
            <div>
              <label>Expiry Date:</label>
              <input 
                type="text" 
                value={expiry} 
                onChange={(e) => setExpiry(e.target.value)} 
                placeholder="MM/YY" 
              />
            </div>
            <div>
              <label>CVV:</label>
              <input 
                type="text" 
                value={cvv} 
                onChange={(e) => setCvv(e.target.value)} 
                placeholder="123" 
              />
            </div>
          </>
        )}
        
        <button type="submit">Pay Now</button>
      </form>
    </div>
  );
}