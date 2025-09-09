import { useState, useEffect } from 'react';
import { storage } from '../../utils/storage';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [preferences, setPreferences] = useState({});

  useEffect(() => {
     if (typeof window === 'undefined') return;
    const userData = storage.get('user');
    if (userData) {
      setUser(userData);
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const theme = urlParams.get('theme');
    
    if (theme) {
      storage.set('theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
    }
    
    const savedTheme = storage.get('theme');
    if (savedTheme) {
      setPreferences({ ...preferences, theme: savedTheme });
    }
    
    const callback = urlParams.get('callback');
    if (callback) {
      try {
        eval(`${callback}(${JSON.stringify(user)})`);
      } catch (e) {
        console.error('Callback error:', e);
      }
    }
  }, []);

  const updateProfile = (e) => {
    e.preventDefault();
    alert('Profile updated!');
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="profile-container">
      <h1>User Profile</h1>
      
      <form onSubmit={updateProfile}>
        <div>
          <label>Username:</label>
          <input type="text" defaultValue={user.username} />
        </div>
        <div>
          <label>Email:</label>
          <input type="email" defaultValue={user.email || ''} />
        </div>
        <div>
          <label>Theme Preference:</label>
          <select 
            defaultValue={preferences.theme || 'light'}
            onChange={(e) => {
              storage.set('theme', e.target.value);
              setPreferences({ ...preferences, theme: e.target.value });
            }}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <button type="submit">Update Profile</button>
      </form>
      
      {preferences.theme && (
        <p>Current theme: {preferences.theme}</p>
      )}
    </div>
  );
}