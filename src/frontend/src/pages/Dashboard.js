// src/frontend/src/pages/Dashboard.js
// Dashboard page for Templeman
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Dashboard = ({ currentUser }) => {
  // Fetch user progress
  const { data: progressData, isLoading: progressLoading, error: progressError } = useQuery({
    queryKey: ['userProgress'],
    queryFn: async () => {
      const response = await axios.get('/progress');
      return response.data.progress;
    }
  });
  
  // Fetch due verses
  const { data: dueVersesData, isLoading: dueVersesLoading, error: dueVersesError } = useQuery({
    queryKey: ['dueVerses'],
    queryFn: async () => {
      const response = await axios.get('/review/due');
      return response.data.dueVerses;
    }
  });
  
  // Fetch achievements
  const { data: achievementsData, isLoading: achievementsLoading, error: achievementsError } = useQuery({
    queryKey: ['userAchievements'],
    queryFn: async () => {
      const response = await axios.get('/achievements/user');
      return response.data.achievements;
    }
  });
  
  // Calculate stats
  const masteredCount = progressData ? progressData.filter(p => p.mastery_level === 3).length : 0;
  const learningCount = progressData ? progressData.filter(p => p.mastery_level > 0 && p.mastery_level < 3).length : 0;
  const dueCount = dueVersesData ? dueVersesData.length : 0;
  const unlockedAchievementsCount = achievementsData ? achievementsData.filter(a => a.unlocked_at).length : 0;
  
  return (
    <div className="dashboard-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {currentUser?.firstName}!</h1>
        <p className="text-gray-600">Continue your journey of hiding God's Word in your heart.</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-3xl font-bold text-indigo-600 mb-2">{masteredCount}</div>
          <div className="text-gray-600">Verses Mastered</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-amber-600 mb-2">{learningCount}</div>
          <div className="text-gray-600">Verses Learning</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-red-600 mb-2">{dueCount}</div>
          <div className="text-gray-600">Due for Review</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">{unlockedAchievementsCount}</div>
          <div className="text-gray-600">Achievements</div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Due for Review Section */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">Due for Review</h2>
          {dueVersesLoading ? (
            <div className="text-center py-8">
              <div className="loading-spinner mx-auto"></div>
              <p>Loading due verses...</p>
            </div>
          ) : dueVersesError ? (
            <div className="alert alert-error">
              Error loading due verses: {dueVersesError.message}
            </div>
          ) : dueVersesData && dueVersesData.length > 0 ? (
            <div className="space-y-4">
              {dueVersesData.slice(0, 5).map((verse) => (
                <div key={verse.id} className="border-b pb-4 last:border-b-0">
                  <div className="font-bold">{verse.reference}</div>
                  <div className="text-gray-600 text-sm truncate">{verse.content}</div>
                  <div className="mt-2 flex gap-2">
                    <Link to={`/verses/${verse.reference}`} className="btn btn-outline btn-sm">
                      Review
                    </Link>
                  </div>
                </div>
              ))}
              {dueVersesData.length > 5 && (
                <div className="text-center mt-4">
                  <Link to="/progress" className="text-indigo-600 hover:underline">
                    View all {dueVersesData.length} due verses
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No verses due for review right now!</p>
              <p className="mt-2">Great job keeping up with your studies.</p>
            </div>
          )}
        </div>
        
        {/* Recent Achievements Section */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">Recent Achievements</h2>
          {achievementsLoading ? (
            <div className="text-center py-8">
              <div className="loading-spinner mx-auto"></div>
              <p>Loading achievements...</p>
            </div>
          ) : achievementsError ? (
            <div className="alert alert-error">
              Error loading achievements: {achievementsError.message}
            </div>
          ) : achievementsData && achievementsData.length > 0 ? (
            <div className="space-y-4">
              {achievementsData
                .filter(a => a.unlocked_at)
                .sort((a, b) => new Date(b.unlocked_at) - new Date(a.unlocked_at))
                .slice(0, 5)
                .map((achievement) => (
                  <div key={achievement.id} className="flex items-center gap-4 border-b pb-4 last:border-b-0">
                    <div className="bg-amber-100 text-amber-800 w-12 h-12 rounded-full flex items-center justify-center">
                      🏆
                    </div>
                    <div className="flex-1">
                      <div className="font-bold">{achievement.name}</div>
                      <div className="text-gray-600 text-sm">{achievement.description}</div>
                    </div>
                  </div>
                ))}
              <div className="text-center mt-4">
                <Link to="/achievements" className="text-indigo-600 hover:underline">
                  View all achievements
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No achievements yet!</p>
              <p className="mt-2">Keep studying to unlock spiritual milestones.</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="card mt-8">
        <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/verses/John 3:16" className="btn btn-outline text-center py-4">
            <div className="font-bold">Memorize John 3:16</div>
            <div className="text-sm text-gray-600">Classic verse</div>
          </Link>
          
          <Link to="/progress" className="btn btn-outline text-center py-4">
            <div className="font-bold">Review Session</div>
            <div className="text-sm text-gray-600">Practice due verses</div>
          </Link>
          
          <Link to="/achievements" className="btn btn-outline text-center py-4">
            <div className="font-bold">View Achievements</div>
            <div className="text-sm text-gray-600">See your progress</div>
          </Link>
          
          <Link to="/profile" className="btn btn-outline text-center py-4">
            <div className="font-bold">Account Settings</div>
            <div className="text-sm text-gray-600">Manage your profile</div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;