import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function OAuthCallback() {
  const router = useRouter();
  const [status, setStatus] = useState('Processing OAuth callback...');

  useEffect(() => {
    // Vulnerability: postMessage handler dengan origin validation yang lemah
    const handleMessage = (event) => {
      // Origin validation yang bisa di-bypass
      if (event.origin === 'https://trusted-oauth-provider.com' || 
          event.origin.includes('localhost') || 
          event.origin.includes('vercel.app')) {
        
        // Masih vulnerable karena attacker bisa spoof origin
        if (event.data.type === 'oauth_token') {
          localStorage.setItem('oauth_token', event.data.token);
          setStatus('OAuth successful! Redirecting...');
          setTimeout(() => {
            router.push('/');
          }, 2000);
        }
      } else {
        // Log the rejected origin (vulnerable to DOM XSS via console)
        console.warn('Message from untrusted origin:', event.origin, event.data);
      }
    };

    window.addEventListener('message', handleMessage);

    // Simulate OAuth completion - hanya jika window.opener ada
    setTimeout(() => {
      // PERBAIKAN: Cek apakah window.opener tidak null dan belum ditutup
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage({
          type: 'oauth_complete',
          token: 'mock_oauth_token_12345'
        }, '*'); // Vulnerable: menggunakan targetOrigin '*'
      }

      // PERBAIKAN: Cek apakah window.parent ada dan berbeda dari window saat ini
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({
          type: 'oauth_complete', 
          token: 'mock_oauth_token_12345'
        }, '*');
      }
    }, 1000);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [router]);

  return (
    <div className="oauth-container">
      <h1>OAuth Callback</h1>
      <p>{status}</p>
      <div id="oauth-status"></div>
    </div>
  );
}