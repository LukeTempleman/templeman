// src/frontend/src/pages/Achievements.js
// Achievements page for Templeman
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const Achievements = () => {
  // Fetch all achievements
  const { data: achievements, isLoading, error } = useQuery({
    queryKey: ['achievements'],
    queryFn: async () => {
      const response = await axios.get('/achievements/user');
      return response.data.achievements;
    }
  });
  
  // Group achievements by category
  const groupedAchievements = achievements?.reduce((acc, achievement) => {
    if (!acc[achievement.category]) {
      acc[achievement.category] = [];
    }
    acc[achievement.category].push(achievement);
    return acc;
  }, {}) || {};
  
  const categoryTitles = {
    spiritual_growth: 'Spiritual Growth',
    consistency: 'Consistency',
    community: 'Community',
    default: 'General'
  };
  
  return (
    <div className="achievements-page">
      <h1 className="text-3xl font-bold mb-6">Your Achievements</h1>
      
      {isLoading ? (
        <div className="text-center py-12">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p>Loading your achievements...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">
          Error loading achievements: {error.message}
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedAchievements).map(([category, categoryAchievements]) => (
            <div key={category} className="card">
              <h2 className="text-2xl font-bold mb-4">
                {categoryTitles[category] || categoryTitles.default}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categoryAchievements.map((achievement) => (
                  <div 
                    key={achievement.id} 
                    className={`flex items-center gap-4 p-4 rounded-lg border ${
                      achievement.unlocked_at 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-gray-50 border-gray-200 opacity-75'
                    }`}
                  >
                    <div className={`text-3xl ${achievement.unlocked_at ? '' : 'grayscale'}`}>
                      🏆
                    </div>
                    <div className="flex-1">
                      <div className="font-bold">{achievement.name}</div>
                      <div className="text-sm text-gray-600 mb-1">{achievement.description}</div>
                      <div className="text-xs text-amber-600 font-medium">
                        +{achievement.xp_reward} XP
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {achievement.unlocked_at 
                        ? `Unlocked ${new Date(achievement.unlocked_at).toLocaleDateString()}` 
                        : 'Locked'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          
          {!achievements || achievements.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No achievements found.</p>
            </div>
          ) : Object.keys(groupedAchievements).length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <p>You haven't unlocked any achievements yet!</p>
              <p className="mt-2">Keep studying to earn spiritual milestones.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Achievements;