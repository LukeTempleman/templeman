// src/frontend/src/pages/Progress.js
// Progress page for Templeman
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Progress = () => {
  // Fetch user progress
  const { data: progressData, isLoading, error } = useQuery({
    queryKey: ['userProgress'],
    queryFn: async () => {
      const response = await axios.get('/progress');
      return response.data.progress;
    }
  });
  
  // Calculate statistics
  const stats = progressData ? progressData.reduce((acc, item) => {
    acc.total++;
    if (item.mastery_level === 3) acc.mastered++;
    else if (item.mastery_level > 0) acc.learning++;
    else acc.new++;
    
    // Add XP from achievements (simplified)
    acc.totalXp += item.mastery_level * 100;
    
    return acc;
  }, { total: 0, mastered: 0, learning: 0, new: 0, totalXp: 0 }) : null;
  
  // Get recently studied verses
  const recentVerses = progressData 
    ? [...progressData]
        .sort((a, b) => new Date(b.last_reviewed) - new Date(a.last_reviewed))
        .slice(0, 10)
    : [];
  
  return (
    <div className="progress-page">
      <h1 className="text-3xl font-bold mb-6">Your Progress</h1>
      
      {isLoading ? (
        <div className="text-center py-12">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p>Loading your progress...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">
          Error loading progress: {error.message}
        </div>
      ) : (
        <>
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="card text-center">
              <div className="text-3xl font-bold text-indigo-600 mb-1">{stats?.total || 0}</div>
              <div className="text-gray-600">Total Verses</div>
            </div>
            
            <div className="card text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">{stats?.mastered || 0}</div>
              <div className="text-gray-600">Mastered</div>
            </div>
            
            <div className="card text-center">
              <div className="text-3xl font-bold text-amber-600 mb-1">{stats?.learning || 0}</div>
              <div className="text-gray-600">Learning</div>
            </div>
            
            <div className="card text-center">
              <div className="text-3xl font-bold text-blue-600 mb-1">{stats?.totalXp || 0}</div>
              <div className="text-gray-600">Total XP</div>
            </div>
          </div>
          
          {/* Mastery Levels Chart Placeholder */}
          <div className="card mb-8">
            <h2 className="text-2xl font-bold mb-4">Mastery Progress</h2>
            <div className="bg-gray-100 border-2 border-dashed rounded-xl w-full h-64 flex items-center justify-center text-gray-500">
              Mastery chart visualization would appear here
            </div>
          </div>
          
          {/* Recently Studied */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Recently Studied</h2>
              <Link to="/review/due" className="btn btn-outline">
                Review Due Verses
              </Link>
            </div>
            
            {recentVerses.length > 0 ? (
              <div className="space-y-4">
                {recentVerses.map((progress) => (
                  <div key={progress.id} className="border-b pb-4 last:border-b-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-lg">{progress.reference}</div>
                        <div className="text-gray-600 text-sm truncate max-w-md">
                          {progress.content}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          progress.mastery_level === 3 ? 'bg-green-100 text-green-800' :
                          progress.mastery_level === 2 ? 'bg-amber-100 text-amber-800' :
                          progress.mastery_level === 1 ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {progress.mastery_level === 3 ? 'Mastered' :
                           progress.mastery_level === 2 ? 'Reviewed' :
                           progress.mastery_level === 1 ? 'Learning' : 'New'}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          Last reviewed: {progress.last_reviewed ? new Date(progress.last_reviewed).toLocaleDateString() : 'Never'}
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <Link to={`/verses/${progress.reference}`} className="btn btn-outline btn-sm">
                        Review Again
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>You haven't studied any verses yet.</p>
                <p className="mt-2">
                  <Link to="/verses/John 3:16" className="text-indigo-600 hover:underline">
                    Start with John 3:16
                  </Link>
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Progress;