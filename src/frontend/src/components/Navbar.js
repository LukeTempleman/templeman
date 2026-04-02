// src/frontend/src/components/Navbar.js
// Navigation bar component for Templeman
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Notifications from './Notifications';

const Navbar = ({ currentUser, onLogout }) => {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    onLogout();
    navigate('/');
  };
  
  return (
    <nav className="navbar bg-white dark:bg-gray-800 shadow-sm">
      <div className="container flex items-center justify-between py-4">
        <Link to="/" className="navbar-brand">
          <h1 className="text-xl font-bold">_TEMPLEMAN_</h1>
        </Link>
        
        <div className="flex items-center gap-4">
          {currentUser ? (
            <>
              <Notifications />
              <span className="hidden md:inline">Welcome, {currentUser.firstName}</span>
              <Link to="/dashboard" className="btn btn-outline">Dashboard</Link>
              <Link to="/churches" className="btn btn-outline">Churches</Link>
              <Link to="/family" className="btn btn-outline">Family</Link>
              <Link to="/progress" className="btn btn-outline">Progress</Link>
              <Link to="/achievements" className="btn btn-outline">Achievements</Link>
              <Link to="/profile" className="btn btn-outline">Profile</Link>
              <button onClick={handleLogout} className="btn btn-outline">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">Login</Link>
              <Link to="/register" className="btn btn-primary">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;