import { useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { auth } from '../utils/auth';

export default function SocialLogin() {
  const router = useRouter();
  const popupRef = useRef(null);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.origin.includes('oauth-provider.com') || 
          event.origin.includes('localhost') ||
          event.origin.includes('vercel.app')) {
        if (event.data.type === 'oauth_token') {
          // Simpan token dan data user
          localStorage.setItem('social_token', event.data.token);
          localStorage.setItem('token', 'oauth_token_' + Date.now());
          
          // Simpan data user
          const userData = {
            username: event.data.user?.username || 'oauth_user',
            email: event.data.user?.email || '',
            role: 'user',
            provider: 'oauth'
          };
          localStorage.setItem('user', JSON.stringify(userData));
          
          // Tutup popup
          if (popupRef.current && !popupRef.current.closed) {
            popupRef.current.close();
          }
          
          // Redirect ke homepage
          router.push('/');
        }
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('message', handleMessage);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('message', handleMessage);
      }
    };
  }, [router]);

  const openOAuthPopup = () => {
    if (typeof window === 'undefined') return;
    
    const popup = window.open('/oauth-popup.html', 'oauthPopup', 'width=500,height=600');
    popupRef.current = popup;
    
    if (popup) {
      // Check if popup is closed by user
      const checkPopup = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkPopup);
          console.log('Popup closed by user');
        }
      }, 1000);
    }
  };

  return (
    <div className="social-login">
      <h3>Social Login</h3>
      <button onClick={openOAuthPopup}>
        <span>Login with OAuth Provider</span>
      </button>
    </div>
  );
}