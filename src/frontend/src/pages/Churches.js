// src/frontend/src/pages/Churches.js
// Churches page for Templeman
import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const Churches = () => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    websiteUrl: ''
  });
  const queryClient = useQueryClient();
  
  // Fetch all churches
  const { data: churches = [], isLoading, error } = useQuery({
    queryKey: ['churches'],
    queryFn: async () => {
      const response = await axios.get('/churches');
      return response.data.churches;
    }
  });
  
  const handleInputChange = (e) => {
    setCreateForm({
      ...createForm,
      [e.target.name]: e.target.value
    });
  };
  
  const handleCreateChurch = async (e) => {
    e.preventDefault();
    
    try {
      await axios.post('/churches', createForm);
      queryClient.invalidateQueries(['churches']);
      setShowCreateForm(false);
      setCreateForm({ name: '', description: '', websiteUrl: '' });
    } catch (error) {
      console.error('Error creating church:', error);
    }
  };
  
  const handleJoinChurch = async (churchId) => {
    try {
      await axios.post('/churches/join', { churchId });
      queryClient.invalidateQueries(['churches']);
    } catch (error) {
      console.error('Error joining church:', error);
    }
  };
  
  return (
    <div className="churches-page">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Church Communities</h1>
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn btn-primary"
        >
          {showCreateForm ? 'Cancel' : 'Create Church'}
        </button>
      </div>
      
      {showCreateForm && (
        <div className="card mb-8">
          <h2 className="text-2xl font-bold mb-4">Create New Church</h2>
          <form onSubmit={handleCreateChurch}>
            <div className="form-group">
              <label className="form-label">Church Name *</label>
              <input
                type="text"
                name="name"
                value={createForm.name}
                onChange={handleInputChange}
                className="form-input"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                value={createForm.description}
                onChange={handleInputChange}
                className="form-input"
                rows="3"
              ></textarea>
            </div>
            
            <div className="form-group">
              <label className="form-label">Website</label>
              <input
                type="url"
                name="websiteUrl"
                value={createForm.websiteUrl}
                onChange={handleInputChange}
                className="form-input"
                placeholder="https://your-church-website.com"
              />
            </div>
            
            <button type="submit" className="btn btn-primary">
              Create Church
            </button>
          </form>
        </div>
      )}
      
      {isLoading ? (
        <div className="text-center py-12">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p>Loading churches...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">
          Error loading churches: {error.message}
        </div>
      ) : churches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {churches.map((church) => (
            <div key={church.id} className="card">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold">{church.name}</h3>
                <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded">
                  {church.member_count} members
                </span>
              </div>
              
              <p className="text-gray-600 mb-4">
                {church.description || 'No description provided.'}
              </p>
              
              {church.website_url && (
                <div className="mb-4">
                  <a 
                    href={church.website_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-indigo-600 hover:underline"
                  >
                    Visit Website
                  </a>
                </div>
              )}
              
              <div className="flex gap-2">
                <button 
                  onClick={() => handleJoinChurch(church.id)}
                  className="btn btn-outline flex-1"
                >
                  Join
                </button>
                <button className="btn btn-outline flex-1">
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">⛪</div>
          <h2 className="text-2xl font-bold mb-2">No Churches Found</h2>
          <p className="text-gray-600 mb-6">
            Be the first to create a church community!
          </p>
          <button 
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary"
          >
            Create Your Church
          </button>
        </div>
      )}
    </div>
  );
};

export default Churches;