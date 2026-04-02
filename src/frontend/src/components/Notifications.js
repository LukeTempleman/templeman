// src/frontend/src/components/Notifications.js
// Notifications component for Templeman
import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const Notifications = () => {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  
  // Fetch unread notifications
  const { data: notifications = [], isLoading, error } = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: async () => {
      const response = await axios.get('/notifications/unread');
      return response.data.notifications;
    },
    refetchInterval: 60000 // Refetch every minute
  });
  
  // Toggle notification panel
  const togglePanel = () => {
    setIsOpen(!isOpen);
    
    // Mark all as read when opening
    if (!isOpen && notifications.length > 0) {
      markAllAsRead();
    }
  };
  
  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await axios.post('/notifications/read-all');
      queryClient.invalidateQueries(['notifications', 'unread']);
    } catch (error) {
      console.error('Error marking notifications as read:', error);
    }
  };
  
  // Mark single notification as read
  const markAsRead = async (notificationId) => {
    try {
      await axios.post('/notifications/read', { notificationId });
      queryClient.invalidateQueries(['notifications', 'unread']);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };
  
  // Get icon based on notification type
  const getTypeIcon = (type) => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return 'ℹ️';
    }
  };
  
  return (
    <div className="notifications-container relative">
      <button 
        onClick={togglePanel}
        className="relative p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
      >
        <span className="text-xl">🔔</span>
        {notifications.length > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl z-50 border border-gray-200 dark:border-gray-700">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <h3 className="font-bold">Notifications</h3>
              {notifications.length > 0 && (
                <button 
                  onClick={markAllAsRead}
                  className="text-sm text-indigo-600 hover:text-indigo-800"
                >
                  Mark all as read
                </button>
              )}
            </div>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center">
                <div className="loading-spinner mx-auto"></div>
              </div>
            ) : error ? (
              <div className="p-4 text-red-500">
                Error loading notifications
              </div>
            ) : notifications.length > 0 ? (
              notifications.map((notification) => (
                <div 
                  key={notification.id} 
                  className="p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750"
                >
                  <div className="flex items-start">
                    <span className="text-xl mr-3">{getTypeIcon(notification.type)}</span>
                    <div className="flex-1">
                      <div className="font-bold text-sm">{notification.title}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {notification.message}
                      </div>
                      <div className="text-xs text-gray-500 mt-2">
                        {new Date(notification.created_at).toLocaleString()}
                      </div>
                    </div>
                    <button 
                      onClick={() => markAsRead(notification.id)}
                      className="text-gray-400 hover:text-gray-600 ml-2"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                <div className="text-4xl mb-2">📭</div>
                <p>No new notifications</p>
              </div>
            )}
          </div>
          
          <div className="p-4 text-center border-t border-gray-200 dark:border-gray-700">
            <button className="text-sm text-indigo-600 hover:text-indigo-800">
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;