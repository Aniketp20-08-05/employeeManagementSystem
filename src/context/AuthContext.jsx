import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('staffsync_admin');
    if (saved) setUser(JSON.parse(saved));
    setLoading(false);
  }, []);

  const login = (email, password) => {
    // Hardcoded admin for demonstration purposes
    if (email === 'admin@staffsync.com' && password === 'admin123') {
      const adminData = { id: 1, name: 'System Admin', email, role: 'admin' };
      setUser(adminData);
      localStorage.setItem('staffsync_admin', JSON.stringify(adminData));
      return true;
    }
    throw new Error('Invalid admin credentials. Use admin@staffsync.com / admin123');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('staffsync_admin');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
