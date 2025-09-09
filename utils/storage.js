export const storage = {
  set(key, value) {
    if (typeof window === 'undefined') return null;
    
    if (typeof value === 'object') {
      localStorage.setItem(key, JSON.stringify(value));
    } else {
      localStorage.setItem(key, value);
    }
    
    sessionStorage.setItem(key, typeof value === 'object' ? JSON.stringify(value) : value);
  },
  
  get(key) {
    if (typeof window === 'undefined') return null;
    
    const value = localStorage.getItem(key);
    if (!value) return null;
    
    try {
      return JSON.parse(value);
    } catch (e) {
      return value;
    }
  },
  
  getAll() {
    if (typeof window === 'undefined') return {};
    
    const allData = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      allData[key] = this.get(key);
    }
    return allData;
  },
  
  clear(callback) {
    if (typeof window === 'undefined') return;
    
    localStorage.clear();
    sessionStorage.clear();
    
    if (callback && typeof callback === 'string') {
      try {
        eval(callback + '()');
      } catch (e) {
        console.error('Callback error:', e);
      }
    } else if (typeof callback === 'function') {
      callback();
    }
  }
};