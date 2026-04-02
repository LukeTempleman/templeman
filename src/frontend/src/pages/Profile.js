// src/frontend/src/pages/Profile.js
// Profile page for Templeman
import React, { useState } from 'react';
import axios from 'axios';

const Profile = ({ currentUser }) => {
  const [profileData, setProfileData] = useState({
    firstName: currentUser?.firstName || '',
    lastName: currentUser?.lastName || '',
    email: currentUser?.email || '',
    username: currentUser?.username || ''
  });
  const [preferences, setPreferences] = useState({
    theme: 'light',
    defaultBibleVersion: 'KJV',
    notificationsEnabled: true
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.startsWith('pref_')) {
      const prefName = name.replace('pref_', '');
      setPreferences({
        ...preferences,
        [prefName]: type === 'checkbox' ? checked : value
      });
    } else {
      setProfileData({
        ...profileData,
        [name]: value
      });
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      // In a real implementation, this would update the user's profile
      // For now, we'll just simulate success
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="profile-page max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Your Profile</h1>
      
      <div className="card mb-8">
        <div className="flex items-center gap-6 mb-6">
          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
          <div>
            <h2 className="text-2xl font-bold">{currentUser?.firstName} {currentUser?.lastName}</h2>
            <p className="text-gray-600">Member since {new Date(currentUser?.createdAt).toLocaleDateString()}</p>
            <p className="text-gray-600">Level {currentUser?.level} • {currentUser?.xpPoints} XP</p>
          </div>
        </div>
        
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="btn btn-outline"
        >
          {isEditing ? 'Cancel Editing' : 'Edit Profile'}
        </button>
      </div>
      
      {message.text && (
        <div className={`alert alert-${message.type} mb-6`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="card mb-6">
          <h3 className="text-xl font-bold mb-4">Personal Information</h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">First Name</label>
              {isEditing ? (
                <input
                  type="text"
                  name="firstName"
                  value={profileData.firstName}
                  onChange={handleChange}
                  className="form-input"
                  disabled={!isEditing}
                />
              ) : (
                <div className="py-2">{profileData.firstName}</div>
              )}
            </div>
            
            <div className="form-group">
              <label className="form-label">Last Name</label>
              {isEditing ? (
                <input
                  type="text"
                  name="lastName"
                  value={profileData.lastName}
                  onChange={handleChange}
                  className="form-input"
                  disabled={!isEditing}
                />
              ) : (
                <div className="py-2">{profileData.lastName}</div>
              )}
            </div>
            
            <div className="form-group">
              <label className="form-label">Username</label>
              {isEditing ? (
                <input
                  type="text"
                  name="username"
                  value={profileData.username}
                  onChange={handleChange}
                  className="form-input"
                  disabled={!isEditing}
                />
              ) : (
                <div className="py-2">{profileData.username}</div>
              )}
            </div>
            
            <div className="form-group">
              <label className="form-label">Email</label>
              {isEditing ? (
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleChange}
                  className="form-input"
                  disabled={!isEditing}
                />
              ) : (
                <div className="py-2">{profileData.email}</div>
              )}
            </div>
          </div>
        </div>
        
        <div className="card mb-6">
          <h3 className="text-xl font-bold mb-4">Preferences</h3>
          
          <div className="space-y-4">
            <div className="form-group">
              <label className="form-label">Theme</label>
              {isEditing ? (
                <select
                  name="pref_theme"
                  value={preferences.theme}
                  onChange={handleChange}
                  className="form-input"
                  disabled={!isEditing}
                >
                  <option value="light">Light (Morning Watch)</option>
                  <option value="dark">Dark (Nave)</option>
                </select>
              ) : (
                <div className="py-2">
                  {preferences.theme === 'light' ? 'Light (Morning Watch)' : 'Dark (Nave)'}
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label className="form-label">Default Bible Version</label>
              {isEditing ? (
                <select
                  name="pref_defaultBibleVersion"
                  value={preferences.defaultBibleVersion}
                  onChange={handleChange}
                  className="form-input"
                  disabled={!isEditing}
                >
                  <option value="KJV">King James Version (KJV)</option>
                  <option value="ESV">English Standard Version (ESV)</option>
                  <option value="NASB">New American Standard Bible (NASB)</option>
                  <option value="NIV">New International Version (NIV)</option>
                </select>
              ) : (
                <div className="py-2">{preferences.defaultBibleVersion}</div>
              )}
            </div>
            
            <div className="form-group">
              <label className="form-label">Enable Notifications</label>
              {isEditing ? (
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="pref_notificationsEnabled"
                    checked={preferences.notificationsEnabled}
                    onChange={handleChange}
                    className="mr-2"
                    disabled={!isEditing}
                  />
                  <span>Receive notifications about reviews and progress</span>
                </div>
              ) : (
                <div className="py-2">
                  {preferences.notificationsEnabled ? 'Enabled' : 'Disabled'}
                </div>
              )}
            </div>
          </div>
        </div>
        
        {isEditing && (
          <button 
            type="submit" 
            className="btn btn-primary w-full py-3"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        )}
      </form>
    </div>
  );
};

export default Profile;