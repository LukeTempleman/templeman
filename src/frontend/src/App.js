// src/frontend/src/App.js
// Main App component for Templeman
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

// Import components
import Navbar from './components/Navbar';
import GameModeSelector from './components/GameModeSelector';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import VerseDetail from './pages/VerseDetail';
import MultipleChoiceGame from './pages/MultipleChoiceGame';
import WordBlitzGame from './pages/WordBlitzGame';
import LightningRoundGame from './pages/LightningRoundGame';
import Churches from './pages/Churches';
import Family from './pages/Family';
import Profile from './pages/Profile';
import Achievements from './pages/Achievements';
import Progress from './pages/Progress';

// Import CSS
import './App.css';

// API base URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Set default axios config
axios.defaults.baseURL = API_BASE_URL;

// Auth context - simplified for now
const useAuth = () => {
  const [token, setToken] = React.useState(localStorage.getItem('token'));
  
  const login = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  };
  
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    delete axios.defaults.headers.common['Authorization'];
  };
  
  // Set token in axios if it exists
  React.useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);
  
  return { token, login, logout, isAuthenticated: !!token };
};

// Main App component
const App = () => {
  const { token, login, logout, isAuthenticated } = useAuth();
  
  // Fetch current user if authenticated
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const response = await axios.get('/auth/me');
      return response.data.user;
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
  
  return (
    <div className="app">
      {isAuthenticated && <Navbar currentUser={currentUser} onLogout={logout} />}
      
      <main className="main-content">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login onLogin={login} />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register onLogin={login} />} />
          
          {/* Protected routes */}
          <Route path="/dashboard" element={isAuthenticated ? <Dashboard currentUser={currentUser} /> : <Navigate to="/login" />} />
          <Route path="/verses/:reference/*" element={isAuthenticated ? <VerseDetail /> : <Navigate to="/login" />} />
          <Route path="/verses/:reference/multiple-choice" element={isAuthenticated ? <MultipleChoiceGame /> : <Navigate to="/login" />} />
          <Route path="/verses/:reference/word-blitz" element={isAuthenticated ? <WordBlitzGame /> : <Navigate to="/login" />} />
          <Route path="/verses/:reference/lightning-round" element={isAuthenticated ? <LightningRoundGame /> : <Navigate to="/login" />} />
          <Route path="/churches" element={isAuthenticated ? <Churches /> : <Navigate to="/login" />} />
          <Route path="/family" element={isAuthenticated ? <Family /> : <Navigate to="/login" />} />
          <Route path="/profile" element={isAuthenticated ? <Profile currentUser={currentUser} /> : <Navigate to="/login" />} />
          <Route path="/achievements" element={isAuthenticated ? <Achievements /> : <Navigate to="/login" />} />
          <Route path="/progress" element={isAuthenticated ? <Progress /> : <Navigate to="/login" />} />
          
          {/* Catch-all route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;