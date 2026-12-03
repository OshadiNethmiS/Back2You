import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch (err) {
    return true;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    const userName = sessionStorage.getItem('userName');

    if (token && userName && !isTokenExpired(token)) {
      setUser({ name: userName, token });
    } else if (token) {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('userName');
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);