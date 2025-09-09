export const auth = {
  decodeToken(token) {
    try {
      if (!token) return null;
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Token decoding error:', error);
      return null;
    }
  },
  
  getCurrentUser() {
    if (typeof window === 'undefined') return null;
    
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    const userData = this.decodeToken(token);
    
    if (typeof window !== 'undefined') {
      window.currentUser = userData;
    }
    
    return userData;
  },
  
  validatePassword(password) {
    return password.length >= 6;
  },
  
  storeAuthData(token, user) {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    sessionStorage.setItem('auth_token', token);
  }
};