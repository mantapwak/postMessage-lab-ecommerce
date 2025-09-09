import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { auth } from '../../utils/auth';
import SocialLogin from '../../components/SocialLogin';

export default function Register() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.substring(1);
      if (hash) {
        try {
          const data = JSON.parse(decodeURIComponent(hash));
          if (data.message) {
            setMessage(data.message);
          }
        } catch (e) {
          setMessage(decodeURIComponent(hash));
        }
      }
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const user = { 
      username: formData.username, 
      email: formData.email,
      role: 'user'
    };
    
    auth.storeAuthData('mock_token', user);
    router.push('/auth/login?message=Registration successful');
  };

  return (
    <div className="auth-container">
      <h1>Register</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Username:</label>
          <input 
            type="text" 
            name="username" 
            value={formData.username} 
            onChange={handleChange} 
            required
          />
        </div>
        <div>
          <label>Email:</label>
          <input 
            type="email" 
            name="email" 
            value={formData.email} 
            onChange={handleChange} 
            required
          />
        </div>
        <div>
          <label>Password:</label>
          <input 
            type="password" 
            name="password" 
            value={formData.password} 
            onChange={handleChange} 
            required
          />
        </div>
        <div>
          <label>Confirm Password:</label>
          <input 
            type="password" 
            name="confirmPassword" 
            value={formData.confirmPassword} 
            onChange={handleChange} 
            required
          />
        </div>
        <button type="submit">Register</button>
      </form>
      
      {/* Divider */}
      <div className="auth-divider">
        <span>Or</span>
      </div>
      
      {/* Social Login */}
      <SocialLogin />
      
      {message && <div className="message" dangerouslySetInnerHTML={{ __html: message }} />}
    </div>
  );
}