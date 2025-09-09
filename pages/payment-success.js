import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { storage } from '../utils/storage';
import Link from 'next/link';

export default function PaymentSuccess() {
  const router = useRouter();
  const { transaction_id } = router.query;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (transaction_id) {
      const paymentHistory = storage.get('payment_history') || [];
      
      // Cari order berdasarkan transaction_id
      const foundOrder = paymentHistory.find(order => order.id === transaction_id);
      
      if (foundOrder) {
        setOrder(foundOrder);
        
        // Vulnerable: Expose order data in global variable
        if (typeof window !== 'undefined') {
          window.lastOrder = foundOrder;
        }
      } else {
        // Fallback: ambil order terakhir jika transaction_id tidak ditemukan
        if (paymentHistory.length > 0) {
          const recentOrder = paymentHistory[paymentHistory.length - 1];
          setOrder(recentOrder);
        }
      }
    }
    
    setLoading(false);
  }, [transaction_id]);

  if (loading) {
    return (
      <div className="payment-success">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="payment-success">
        <h1>Order Not Found</h1>
        <p>We couldn't find your order details. Please check your order history.</p>
        <Link href="/user/orders">View Order History</Link>
      </div>
    );
  }

  return (
    <div className="payment-success">
      <div className="success-icon">✓</div>
      <h1>Payment Successful</h1>
      <p>Thank you for your order!</p>
      
      <div className="order-details">
        <h2>Order Details</h2>
        <p><strong>Order ID:</strong> #{order.id}</p>
        <p><strong>Order Date:</strong> {new Date(order.date).toLocaleDateString()}</p>
        <p><strong>Total Amount:</strong> ${order.total.toFixed(2)}</p>
        <p><strong>Status:</strong> <span className="status completed">{order.status}</span></p>
        
        {order.paymentData && (
          <>
            <p><strong>Payment Method:</strong> Credit Card ending with {order.paymentData.last4}</p>
            <p><strong>Transaction ID:</strong> {order.paymentData.transactionId || order.id}</p>
          </>
        )}
      </div>
      
      <div className="order-items">
        <h3>Items Ordered:</h3>
        {order.items.map(item => (
          <div key={item.id} className="order-item">
            <span>{item.name} x {item.quantity}</span>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>
      
      <div className="action-buttons">
        <Link href="/user/orders" className="view-orders-btn">
          View Order History
        </Link>
        <Link href="/products" className="continue-shopping-btn">
          Continue Shopping
        </Link>
      </div>
      
      {/* Vulnerable: Expose order data in HTML */}
      <div id="order-data" data-order={JSON.stringify(order)} style={{display: 'none'}}></div>
    </div>
  );
}