import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { storage } from '../../utils/storage';

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [product, setProduct] = useState(null);
  const [iframeSrc, setIframeSrc] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is authenticated
    const checkAuth = () => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        setIsAuthenticated(!!token && !!user);
      }
    };

    checkAuth();

    const products = {
      1: { id: 1, name: 'Laptop', price: 999, description: 'High-performance laptop' },
      2: { id: 2, name: 'Smartphone', price: 699, description: 'Latest smartphone' },
      3: { id: 3, name: 'Headphones', price: 199, description: 'Noise-cancelling headphones' }
    };
    
    if (id && products[id]) {
      setProduct(products[id]);
    }
    
    const { embed } = router.query;
    if (embed) {
      if (embed.includes('review')) {
        setIframeSrc(embed);
      } else {
        setIframeSrc(decodeURIComponent(embed));
      }
    }
  }, [id, router.query]);

  const addToCart = () => {
    // Check authentication before adding to cart
    if (!isAuthenticated) {
      alert('Please login first to add items to cart');
      router.push('/auth/login');
      return;
    }
    
    if (!product) return;
    
    // Get current cart from storage
    const currentCart = storage.get('cart') || [];
    
    // Check if product already in cart
    const existingItemIndex = currentCart.findIndex(item => item.id === product.id);
    
    if (existingItemIndex >= 0) {
      // Update quantity if product exists
      currentCart[existingItemIndex].quantity += quantity;
    } else {
      // Add new item to cart
      currentCart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        image: `/products/${product.id}.jpg`
      });
    }
    
    // Save updated cart
    storage.set('cart', currentCart);
    
    // Show confirmation
    alert(`${quantity} ${product.name}(s) added to cart!`);
    
    // Redirect to cart page
    router.push('/cart');
  };

  if (!product) {
    return <div>Loading...</div>;
  }

  return (
    <div className="product-detail">
      <div className="product-header">
        <h1>{product.name}</h1>
        <p className="product-price">${product.price}</p>
      </div>
      
      <p className="product-description">{product.description}</p>
      
      <div className="product-actions">
        <div className="quantity-selector">
          <label htmlFor="quantity">Quantity:</label>
          <input
            type="number"
            id="quantity"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          />
        </div>
        
        <button 
          className="add-to-cart-btn" 
          onClick={addToCart}
          disabled={!isAuthenticated}
        >
          {isAuthenticated ? 'Add to Cart' : 'Login to Add to Cart'}
        </button>
      </div>
      
      {!isAuthenticated && (
        <div className="auth-required">
          <p>You need to be logged in to add items to your cart.</p>
          <button onClick={() => router.push('/auth/login')}>
            Go to Login
          </button>
        </div>
      )}
      
      {iframeSrc && (
        <iframe 
          src={iframeSrc}
          style={{ width: '100%', height: '300px', border: 'none', marginTop: '20px' }}
          title="Product Reviews"
        />
      )}
    </div>
  );
}