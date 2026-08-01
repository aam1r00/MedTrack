import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('medtrack_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return null; }
    }
    return null;
  });

  const [presetUsers, setPresetUsers] = useState([]);

  useEffect(() => {
    api.getPresetUsers().then(data => setPresetUsers(data)).catch(() => {});
  }, []);

  const loginUser = (userData, token = 'mock_jwt_token') => {
    setUser(userData);
    localStorage.setItem('medtrack_user', JSON.stringify(userData));
    localStorage.setItem('medtrack_token', token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('medtrack_user');
    localStorage.removeItem('medtrack_token');
  };

  const switchUser = (userId) => {
    const target = presetUsers.find(u => u.id === userId);
    if (target) {
      loginUser(target);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loginUser, logout, switchUser, presetUsers }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
