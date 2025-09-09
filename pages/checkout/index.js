import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { storage } from '../../utils/storage';

export default function Checkout() {
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [user, setUser] = useState(null);
  const [shippingInfo, setShippingInfo] = useState({
    name: '',
    address: '',
    city: '',
    zip: '',
    country: ''
  });
  const [paymentStatus, setPaymentStatus] = useState('');
  const [showCreditCardForm, setShowCreditCardForm] = useState(false);
  const [cardData, setCardData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [cardErrors, setCardErrors] = useState({});
  const [isCardValid, setIsCardValid] = useState(false);

  useEffect(() => {
    const savedOrder = storage.get('pending_order');
    const savedUser = storage.get('user');
    
    if (savedOrder) setOrder(savedOrder);
    if (savedUser) setUser(savedUser);
    
    // Handler untuk message dari iframe payment
    const handleMessage = (event) => {
      console.log('Message received:', event.data);
      
      if (event.origin.includes('localhost') || 
          event.origin.includes('vercel.app')) {
        if (event.data.type === 'payment_processed') {
          setPaymentStatus(event.data.data.status);
          
          if (event.data.data.status === 'success') {
            completeOrder(event.data.data);
          }
        }
      }
    };
    
    window.addEventListener('message', handleMessage);
    
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  useEffect(() => {
    // Validasi kartu kredit saat data berubah
    validateCard();
  }, [cardData]);

  const validateCard = () => {
    const errors = {};
    let isValid = true;

    // Validasi nomor kartu (16 digit)
    if (!/^\d{16}$/.test(cardData.cardNumber.replace(/\s/g, ''))) {
      errors.cardNumber = 'Nomor kartu harus 16 digit';
      isValid = false;
    }

    // Validasi expiry date (MM/YY)
    if (!/^\d{2}\/\d{2}$/.test(cardData.expiry)) {
      errors.expiry = 'Format harus MM/YY';
      isValid = false;
    }

    // Validasi CVV (3-4 digit)
    if (!/^\d{3,4}$/.test(cardData.cvv)) {
      errors.cvv = 'CVV harus 3-4 digit';
      isValid = false;
    }

    // Validasi nama
    if (!cardData.name.trim()) {
      errors.name = 'Nama pada kartu harus diisi';
      isValid = false;
    }

    setCardErrors(errors);
    setIsCardValid(isValid);
    return isValid;
  };

  const handleCardInput = (field, value) => {
    let formattedValue = value;
    
    // Format input berdasarkan field
    switch(field) {
      case 'cardNumber':
        // Hanya angka dan batasi 16 digit
        formattedValue = value.replace(/\D/g, '').substring(0, 16);
        // Tambahkan spasi setiap 4 digit
        if (formattedValue.length > 0) {
          formattedValue = formattedValue.match(new RegExp('.{1,4}', 'g')).join(' ');
        }
        break;
      case 'expiry':
        // Format MM/YY
        formattedValue = value.replace(/\D/g, '').substring(0, 4);
        if (formattedValue.length > 2) {
          formattedValue = formattedValue.substring(0, 2) + '/' + formattedValue.substring(2);
        }
        break;
      case 'cvv':
        // Hanya angka, maksimal 4 digit
        formattedValue = value.replace(/\D/g, '').substring(0, 4);
        break;
      default:
        break;
    }
    
    setCardData(prev => ({
      ...prev,
      [field]: formattedValue
    }));
  };

  const completeOrder = (paymentData) => {
    if (!order) return;
    
    // Generate transaction ID
    const transactionId = 'txn_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // Save order to payment history
    const paymentHistory = storage.get('payment_history') || [];
    const newOrder = {
      id: transactionId,
      date: new Date().toISOString(),
      items: order.items,
      total: order.total,
      status: 'completed',
      shippingInfo,
      paymentData: {
        ...paymentData,
        last4: cardData.cardNumber.replace(/\s/g, '').slice(-4),
        transactionId: transactionId
      }
    };
    
    paymentHistory.push(newOrder);
    storage.set('payment_history', paymentHistory);
    
    // Clear cart and pending order
    storage.set('cart', []);
    storage.set('pending_order', null);
    
    // Redirect to success page dengan transaction ID
    router.push(`/payment-success?transaction_id=${transactionId}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!order) return;
    
    if (!validateCard()) {
      alert('Please fix card errors before proceeding');
      return;
    }
    
    setPaymentStatus('processing');
    
    // Process payment melalui iframe
    const iframe = document.getElementById('payment-iframe');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({
        type: 'process_payment',
        amount: order.total,
        currency: 'USD',
        cardData: cardData
      }, '*');
    } else {
      // Fallback: langsung complete order jika iframe tidak ada
      completeOrder({
        status: 'success',
        amount: order.total,
        currency: 'USD'
      });
    }
  };

  if (!order) {
    return (
      <div className="checkout-container">
        <h1>Checkout</h1>
        <p>No order found. Please add items to your cart first.</p>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>
      
      {paymentStatus === 'processing' && (
        <div className="payment-processing">
          <p>Processing your payment...</p>
        </div>
      )}
      
      <div className="checkout-content">
        <div className="order-summary">
          <h2>Order Summary</h2>
          {order.items.map(item => (
            <div key={item.id} className="order-item">
              <span>{item.name} x {item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="order-total">
            <strong>Total: ${order.total.toFixed(2)}</strong>
          </div>
        </div>
        
        <form className="shipping-form" onSubmit={handleSubmit}>
          <h2>Shipping Information</h2>
          
          <div className="form-group">
            <label>Full Name:</label>
            <input 
              type="text" 
              value={shippingInfo.name}
              onChange={(e) => setShippingInfo({...shippingInfo, name: e.target.value})}
              required 
            />
          </div>
          
          <div className="form-group">
            <label>Address:</label>
            <input 
              type="text" 
              value={shippingInfo.address}
              onChange={(e) => setShippingInfo({...shippingInfo, address: e.target.value})}
              required 
            />
          </div>
          
          <div className="form-group">
            <label>City:</label>
            <input 
              type="text" 
              value={shippingInfo.city}
              onChange={(e) => setShippingInfo({...shippingInfo, city: e.target.value})}
              required 
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>ZIP Code:</label>
              <input 
                type="text" 
                value={shippingInfo.zip}
                onChange={(e) => setShippingInfo({...shippingInfo, zip: e.target.value})}
                required 
              />
            </div>
            
            <div className="form-group">
              <label>Country:</label>
              <input 
                type="text" 
                value={shippingInfo.country}
                onChange={(e) => setShippingInfo({...shippingInfo, country: e.target.value})}
                required 
              />
            </div>
          </div>
          
          <div className="payment-section">
            <h2>Payment Method</h2>
            
            {!showCreditCardForm ? (
              <button 
                type="button" 
                className="add-card-btn"
                onClick={() => setShowCreditCardForm(true)}
              >
                Add Credit Card
              </button>
            ) : (
              <div className="credit-card-form">
                <div className="form-group">
                  <label>Name on Card:</label>
                  <input 
                    type="text" 
                    value={cardData.name}
                    onChange={(e) => handleCardInput('name', e.target.value)}
                    required 
                  />
                  {cardErrors.name && <span className="error-text">{cardErrors.name}</span>}
                </div>
                
                <div className="form-group">
                  <label>Card Number:</label>
                  <input 
                    type="text" 
                    value={cardData.cardNumber}
                    onChange={(e) => handleCardInput('cardNumber', e.target.value)}
                    placeholder="1234 5678 9012 3456"
                    required 
                  />
                  {cardErrors.cardNumber && <span className="error-text">{cardErrors.cardNumber}</span>}
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Expiry Date:</label>
                    <input 
                      type="text" 
                      value={cardData.expiry}
                      onChange={(e) => handleCardInput('expiry', e.target.value)}
                      placeholder="MM/YY"
                      required 
                    />
                    {cardErrors.expiry && <span className="error-text">{cardErrors.expiry}</span>}
                  </div>
                  
                  <div className="form-group">
                    <label>CVV:</label>
                    <input 
                      type="text" 
                      value={cardData.cvv}
                      onChange={(e) => handleCardInput('cvv', e.target.value)}
                      placeholder="123"
                      required 
                    />
                    {cardErrors.cvv && <span className="error-text">{cardErrors.cvv}</span>}
                  </div>
                </div>
                
                <button 
                  type="submit" 
                  className="pay-now-btn"
                  disabled={!isCardValid || paymentStatus === 'processing'}
                >
                  {paymentStatus === 'processing' ? 'Processing...' : 'Pay Now'}
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
      
      {/* Payment iframe (hidden) */}
      <iframe 
        src="/payment-frame.html" 
        id="payment-iframe"
        style={{ display: 'none' }}
        title="Payment Frame"
      />
    </div>
  );
}