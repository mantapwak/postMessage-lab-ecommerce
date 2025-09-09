import { useEffect } from 'react';
import Navbar from './Navbar';
import { storage } from '../utils/storage';

export default function Layout({ children }) {
  useEffect(() => {
    // Hanya jalankan di client side
    const urlParams = new URLSearchParams(window.location.search);
    const theme = urlParams.get('theme');
    
    if (theme) {
      document.documentElement.setAttribute('data-theme', theme);
      storage.set('theme', theme);
    }
  }, []);

  return (
    <div className="layout">
      <Navbar />
      <main>{children}</main>
      
      {/* Pindahkan script ke useEffect untuk menghindari SSR error */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            // Hanya jalankan di client side
            if (typeof window !== 'undefined') {
              const userData = JSON.parse(localStorage.getItem('user') || '{}');
              if (userData && Object.keys(userData).length > 0) {
                window.currentUser = userData;
              }
            }
          `
        }}
      />
    </div>
  );
}