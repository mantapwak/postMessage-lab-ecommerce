import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { storage } from '../utils/storage';

export default function Navbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check login status on component mount
    const checkLoginStatus = () => {
      const token = storage.get('token');
      const userData = storage.get('user');
      setIsLoggedIn(!!token);
      if (userData) setUser(userData);
    };

    checkLoginStatus();

    // Also check when storage changes
    const handleStorageChange = () => {
      checkLoginStatus();
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    router.push(`/products?q=${encodeURIComponent(searchQuery)}`);
  };

  const handleLogout = () => {
    storage.clear();
    setIsLoggedIn(false);
    setUser(null);
    router.push('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <a href="/">XSS Lab Store</a>
      </div>
      
      <div className="nav-search">
        <form onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </div>
      
      <div className="nav-links">
        <a href="/products">Products</a>
        <a href="/cart">Cart</a>
        {isLoggedIn ? (
          <>
            <a href="/user/orders">Orders</a>
            <a href="/user/profile">Profile</a>
            {user && <span>Welcome, {user.username}</span>}
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <a href="/auth/login">Login</a>
            <a href="/auth/register">Register</a>
          </>
        )}
      </div>
    </nav>
  );
}