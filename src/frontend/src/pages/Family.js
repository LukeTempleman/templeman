// src/frontend/src/pages/Family.js
// Family mode page for Templeman
import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const Family = () => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    childUsername: ''
  });
  const queryClient = useQueryClient();
  
  // Fetch family profiles
  const { data: familyProfiles = [], isLoading, error } = useQuery({
    queryKey: ['familyProfiles'],
    queryFn: async () => {
      const response = await axios.get('/family/profiles');
      return response.data.familyProfiles;
    }
  });
  
  // Fetch family members
  const { data: familyMembers = [] } = useQuery({
    queryKey: ['familyMembers'],
    queryFn: async () => {
      const response = await axios.get('/family/members');
      return response.data.familyMembers;
    }
  });
  
  const handleInputChange = (e) => {
    setCreateForm({
      ...createForm,
      [e.target.name]: e.target.value
    });
  };
  
  const handleCreateProfile = async (e) => {
    e.preventDefault();
    
    try {
      // In a real implementation, we would first lookup the child user by username
      // For this demo, we'll just use a placeholder
      await axios.post('/family/profiles', { childUserId: 1 });
      queryClient.invalidateQueries(['familyProfiles']);
      setShowCreateForm(false);
      setCreateForm({ childUsername: '' });
    } catch (error) {
      console.error('Error creating family profile:', error);
    }
  };
  
  const handleApproveProfile = async (profileId) => {
    try {
      await axios.post('/family/profiles/approve', { profileId });
      queryClient.invalidateQueries(['familyProfiles']);
      queryClient.invalidateQueries(['familyMembers']);
    } catch (error) {
      console.error('Error approving family profile:', error);
    }
  };
  
  const handleAssignVerse = async (familyMemberId) => {
    try {
      // For demo, assign John 3:16
      await axios.post('/family/assign', { 
        familyMemberId, 
        verseId: 1,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 1 week from now
      });
      
      alert('Verse assigned successfully!');
    } catch (error) {
      console.error('Error assigning verse:', error);
    }
  };
  
  return (
    <div className="family-page">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Family Mode</h1>
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn btn-primary"
        >
          {showCreateForm ? 'Cancel' : 'Add Family Member'}
        </button>
      </div>
      
      {showCreateForm && (
        <div className="card mb-8">
          <h2 className="text-2xl font-bold mb-4">Add Child Account</h2>
          <form onSubmit={handleCreateProfile}>
            <div className="form-group">
              <label className="form-label">Child's Username *</label>
              <input
                type="text"
                name="childUsername"
                value={createForm.childUsername}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter child's username"
                required
              />
            </div>
            
            <button type="submit" className="btn btn-primary">
              Send Request
            </button>
          </form>
          
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-bold mb-2">How Family Mode Works</h3>
            <ul className="list-disc pl-5 text-sm text-gray-700">
              <li>Children must have child accounts created by parents</li>
              <li>Parents can assign verses for children to memorize</li>
              <li>All activities are supervised and age-appropriate</li>
              <li>Special game modes designed for younger learners</li>
            </ul>
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Family Profiles Section */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">Family Connections</h2>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="loading-spinner mx-auto mb-4"></div>
              <p>Loading family connections...</p>
            </div>
          ) : error ? (
            <div className="alert alert-error">
              Error loading family connections: {error.message}
            </div>
          ) : familyProfiles.length > 0 ? (
            <div className="space-y-4">
              {familyProfiles.map((profile) => (
                <div key={profile.id} className="border-b pb-4 last:border-b-0">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-bold">
                        {profile.child_first_name} {profile.child_last_name}
                      </div>
                      <div className="text-sm text-gray-600">
                        Username: {profile.child_username}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`inline-block px-2 py-1 rounded text-xs ${
                        profile.approved 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {profile.approved ? 'Approved' : 'Pending'}
                      </div>
                      {!profile.approved && (
                        <button
                          onClick={() => handleApproveProfile(profile.id)}
                          className="btn btn-outline btn-sm ml-2"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No family connections yet.</p>
              <p className="mt-2">Add a child account to get started!</p>
            </div>
          )}
        </div>
        
        {/* Family Members Section */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">Family Members</h2>
          
          {familyMembers.length > 0 ? (
            <div className="space-y-4">
              {familyMembers.map((member) => (
                <div key={member.family_member_id} className="flex justify-between items-center border-b pb-4 last:border-b-0">
                  <div>
                    <div className="font-bold">
                      {member.first_name} {member.last_name}
                    </div>
                    <div className="text-sm text-gray-600">
                      @{member.username} • {member.relationship}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleAssignVerse(member.family_member_id)}
                      className="btn btn-outline btn-sm"
                    >
                      Assign Verse
                    </button>
                    <button className="btn btn-outline btn-sm">
                      View Progress
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No approved family members yet.</p>
              <p className="mt-2">Approve pending connections to see family members here.</p>
            </div>
          )}
          
          {/* Child-Safe Game Modes */}
          <div className="mt-8">
            <h3 className="text-xl font-bold mb-4">Child-Friendly Games</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-green-50 rounded-lg text-center">
                <div className="text-3xl mb-2">🎨</div>
                <div className="font-bold">Color Matching</div>
                <div className="text-sm text-gray-600">Match colors to words</div>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg text-center">
                <div className="text-3xl mb-2">🧩</div>
                <div className="font-bold">Simple Puzzle</div>
                <div className="text-sm text-gray-600">Piece together verses</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Safety Information */}
      <div className="card mt-8">
        <h2 className="text-2xl font-bold mb-4">Child Safety Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl mb-2">🛡️</div>
            <div className="font-bold">Parental Controls</div>
            <div className="text-sm text-gray-600">Full oversight of child activities</div>
          </div>
          <div className="text-center">
            <div className="text-3xl mb-2">⏰</div>
            <div className="font-bold">Time Limits</div>
            <div className="text-sm text-gray-600">Set daily usage restrictions</div>
          </div>
          <div className="text-center">
            <div className="text-3xl mb-2">🔒</div>
            <div className="font-bold">Content Filtering</div>
            <div className="text-sm text-gray-600">Age-appropriate content only</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Family;