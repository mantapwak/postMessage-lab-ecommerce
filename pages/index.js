import Link from 'next/link';
import { useEffect, useState } from 'react';
import { storage } from '../utils/storage';

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check login status
    const checkAuthStatus = () => {
      const token = storage.get('token');
      const userData = storage.get('user');
      setIsLoggedIn(!!token && !!userData);
      if (userData) setUser(userData);
      setLoading(false);
    };

    checkAuthStatus();

    // Listen for storage changes
    const handleStorageChange = () => {
      checkAuthStatus();
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Welcome to XSS Lab E-commerce</h1>
      <p>Practice your DOM XSS and postMessage exploitation skills</p>
      
      {isLoggedIn && user && (
        <div className="welcome-message">
          <p>Hello, <strong>{user.username}</strong>! You are logged in.</p>
          <p>Start exploring our products or check your order history.</p>
        </div>
      )}
      
      <div className="grid">
        {/* Hanya tampilkan Login dan Register jika belum login */}
        {!isLoggedIn && (
          <>
            <Link href="/auth/login" passHref>
              <div className="card">
                <h3>Login &rarr;</h3>
                <p>DOM XSS via URL parameters with filter bypass</p>
              </div>
            </Link>

            <Link href="/auth/register" passHref>
              <div className="card">
                <h3>Register &rarr;</h3>
                <p>Location.hash reflection with validation evasion</p>
              </div>
            </Link>
          </>
        )}

        {/* Selalu tampilkan Products, Cart, dan Checkout */}
        <Link href="/products" passHref>
          <div className="card">
            <h3>Products &rarr;</h3>
            <p>Search functionality with advanced XSS filter bypass</p>
          </div>
        </Link>

        <Link href="/cart" passHref>
          <div className="card">
            <h3>Cart &rarr;</h3>
            <p>LocalStorage manipulation with XSS persistence</p>
          </div>
        </Link>

        {/* Hanya tampilkan Checkout jika sudah login */}
        {isLoggedIn && (
          <Link href="/checkout" passHref>
            <div className="card">
              <h3>Checkout &rarr;</h3>
              <p>postMessage communication with payment widget</p>
            </div>
          </Link>
        )}

        {/* Tambahkan card untuk Order History jika sudah login */}
        {isLoggedIn && (
          <Link href="/user/orders" passHref>
            <div className="card">
              <h3>Order History &rarr;</h3>
              <p>View your past orders and payment history</p>
            </div>
          </Link>
        )}

        {/* Tambahkan card untuk Profile Management jika sudah login */}
        {isLoggedIn && (
          <Link href="/user/profile" passHref>
            <div className="card">
              <h3>Profile &rarr;</h3>
              <p>Manage your account settings and preferences</p>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}