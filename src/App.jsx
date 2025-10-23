// src/App.jsx
import React, { useState } from 'react';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/dashboard';
import './styles.module.css'; // Import global CSS modules for Webpack/Vite

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);

  const handleLogin = (role) => {
    // FIX: Ensures state changes to trigger Dashboard render
    setIsLoggedIn(true);
    setUserRole(role);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole(null);
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return <Dashboard onLogout={handleLogout} userRole={userRole} />;
}

export default App;