import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { storage } from '../../utils/storage';

export default function Cart() {
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [discountCode, setDiscountCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);

  useEffect(() => {
    const savedCart = storage.get('cart') || [];
    setCart(savedCart);
    
    const { code } = new URLSearchParams(window.location.search);
    if (code) {
      setDiscountCode(code);
      storage.set('discount_code', code);
      
      try {
        const discountInfo = JSON.parse(decodeURIComponent(code));
        if (discountInfo.apply) {
          document.getElementById('discount-message').innerHTML = 
            `Discount applied: ${discountInfo.value}`;
          setDiscountApplied(true);
        }
      } catch (e) {
        document.getElementById('discount-message').innerHTML = 
          `Discount code: ${code}`;
      }
    }
  }, []);

  const updateQuantity = (id, newQuantity) => {
    if (newQuantity < 1) return;
    
    const updatedCart = cart.map(item => 
      item.id === id ? { ...item, quantity: newQuantity } : item
    );
    setCart(updatedCart);
    storage.set('cart', updatedCart);
  };

  const removeItem = (id) => {
    const updatedCart = cart.filter(item => item.id !== id);
    setCart(updatedCart);
    storage.set('cart', updatedCart);
  };

  const calculateTotal = () => {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const discount = discountApplied ? subtotal * 0.1 : 0; // 10% discount if applied
    const total = subtotal - discount;
    
    return { subtotal, discount, total };
  };

  const { subtotal, discount, total } = calculateTotal();

  if (cart.length === 0) {
    return (
      <div className="cart-container">
        <h1>Shopping Cart</h1>
        <div className="empty-cart">
          <p>Your cart is empty</p>
          <button onClick={() => router.push('/products')}>Continue Shopping</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h1>Shopping Cart</h1>
      
      <div className="cart-items">
        {cart.map(item => (
          <div key={item.id} className="cart-item">
            <div className="item-info">
              <h3>{item.name}</h3>
              <p>Price: ${item.price}</p>
            </div>
            
            <div className="item-controls">
              <div className="quantity-control">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
              
              <p className="item-total">${(item.price * item.quantity).toFixed(2)}</p>
              
              <button 
                className="remove-btn"
                onClick={() => removeItem(item.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="discount-section">
        <div id="discount-message"></div>
        
        <div className="discount-input">
          <input
            type="text"
            placeholder="Enter discount code"
            value={discountCode}
            onChange={(e) => setDiscountCode(e.target.value)}
          />
          <button onClick={() => {
            storage.set('discount_code', discountCode);
            window.location.search = `?code=${encodeURIComponent(discountCode)}`;
          }}>
            Apply Discount
          </button>
        </div>
      </div>
      
      <div className="cart-summary">
        <div className="summary-row">
          <span>Subtotal:</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        
        {discount > 0 && (
          <div className="summary-row discount">
            <span>Discount:</span>
            <span>-${discount.toFixed(2)}</span>
          </div>
        )}
        
        <div className="summary-row total">
          <span>Total:</span>
          <span>${total.toFixed(2)}</span>
        </div>
        
        <button 
          className="checkout-btn"
          onClick={() => {
            storage.set('pending_order', {
              items: cart,
              subtotal,
              discount,
              total,
              discountCode: discountApplied ? discountCode : null
            });
            router.push('/checkout');
          }}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}