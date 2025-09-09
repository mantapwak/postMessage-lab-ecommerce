import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { storage } from '../utils/storage';

export const useAuth = (redirectToLogin = false) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = () => {
      // Pastikan kita di client side
      if (typeof window === 'undefined') {
        setLoading(false);
        return;
      }

      const token = storage.get('token');
      const userData = storage.get('user');
      const isAuth = !!token && !!userData;
      
      setIsAuthenticated(isAuth);
      if (userData) setUser(userData);
      setLoading(false);
      
      if (redirectToLogin && !isAuth) {
        router.push('/auth/login');
      }
    };

    checkAuth();

    // Listen for storage changes
    const handleStorageChange = () => {
      checkAuth();
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [router, redirectToLogin]);

  return { isAuthenticated, user, loading };
};

// Higher Order Component untuk melindungi halaman yang memerlukan autentikasi
export const withAuth = (WrappedComponent) => {
  return (props) => {
    const { isAuthenticated, loading } = useAuth(true);
    
    if (loading) {
      return <div>Loading...</div>;
    }
    
    return <WrappedComponent {...props} />;
  };
};