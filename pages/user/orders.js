import { useState, useEffect } from 'react';
import { storage } from '../../utils/storage';
import { api } from '../../utils/api';
import Link from 'next/link';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // Get orders from payment history
        const paymentHistory = storage.get('payment_history') || [];
        
        // Urutkan orders berdasarkan tanggal (terbaru pertama)
        const sortedOrders = paymentHistory.sort((a, b) => 
          new Date(b.date) - new Date(a.date)
        );
        
        setOrders(sortedOrders);
        
        // Vulnerable: Expose sensitive data
        const token = storage.get('token');
        const user = storage.get('user') || {};
        
        const sensitiveData = {
          username: user.username,
          token: token,
          apiKey: api.apiKey,
          paymentHistory: paymentHistory
        };
        
        // Store in global variable (vulnerable)
        if (typeof window !== 'undefined') {
          window.__userData = sensitiveData;
        }
        
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return <div className="orders-container">Loading orders...</div>;
  }

  return (
    <div className="orders-container">
      <h1>Order History</h1>
      
      {orders.length === 0 ? (
        <div className="no-orders">
          <p>No orders found.</p>
          <Link href="/products">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <h3>Order #{order.id}</h3>
                <span className="order-date">{new Date(order.date).toLocaleDateString()}</span>
              </div>
              
              <div className="order-details">
                <p><strong>Status:</strong> <span className={`status ${order.status}`}>{order.status}</span></p>
                <p><strong>Total:</strong> ${order.total.toFixed(2)}</p>
                
                <div className="order-items">
                  <h4>Items:</h4>
                  {order.items.map(item => (
                    <div key={item.id} className="order-item">
                      <span>{item.name} x {item.quantity}</span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                
                {order.paymentData && (
                  <div className="payment-info">
                    <h4>Payment Information:</h4>
                    <p>Credit Card ending with {order.paymentData.last4}</p>
                    <p>Transaction ID: {order.paymentData.transactionId || order.id}</p>
                  </div>
                )}
                
                {order.shippingInfo && (
                  <div className="shipping-info">
                    <h4>Shipping Address:</h4>
                    <p>{order.shippingInfo.name}</p>
                    <p>{order.shippingInfo.address}</p>
                    <p>{order.shippingInfo.city}, {order.shippingInfo.zip}</p>
                    <p>{order.shippingInfo.country}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Vulnerable: Expose data in attributes */}
      <div id="order-data" data-user={JSON.stringify(storage.get('user'))}></div>
      
      {/* Vulnerable: Inline script with sensitive data */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            var userOrders = ${JSON.stringify(orders)};
            console.log('Order data loaded:', userOrders);
          `
        }}
      />
    </div>
  );
}