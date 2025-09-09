import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { auth } from '../../utils/auth';
import SocialLogin from '../../components/SocialLogin';

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    const { error: errorParam, message } = router.query;
    
    if (errorParam) {
      let filteredError = errorParam;
      filteredError = filteredError.replace(/script/gi, 'scr_ipt');
      filteredError = filteredError.replace(/onerror/gi, 'on_error');
      filteredError = filteredError.replace(/javascript/gi, 'java_script');
      
      setError(filteredError);
    }
    
    if (message) {
      if (typeof window !== 'undefined') {
        document.write(`<div class="info-message">${message}</div>`);
      }
    }
  }, [router.query]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'admin' && password === 'password') {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImFkbWluIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
      const user = { username, role: 'admin' };
      
      auth.storeAuthData(token, user);
      router.push('/');
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="auth-container">
      <h1>Login</h1>
      <form onSubmit={handleLogin}>
        <div>
          <label>Username:</label>
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
          />
        </div>
        <div>
          <label>Password:</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
        </div>
        <button type="submit">Login</button>
      </form>
      
      {/* Divider */}
      <div className="auth-divider">
        <span>Or</span>
      </div>
      
      {/* Social Login */}
      <SocialLogin />
      
      {error && <div className="error-message" dangerouslySetInnerHTML={{ __html: error }} />}
      
      <p>
        <a href="/auth/register">Create an account</a>
      </p>
    </div>
  );
}