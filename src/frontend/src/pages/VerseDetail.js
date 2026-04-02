// src/frontend/src/pages/VerseDetail.js
// Verse detail page with Fill-in-the-Blank game mode for Templeman
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const VerseDetail = () => {
  const { reference } = useParams();
  const queryClient = useQueryClient();
  
  // State for the fill-in-the-blank game
  const [gameState, setGameState] = useState('view'); // 'view', 'playing', 'review'
  const [words, setWords] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [totalWords, setTotalWords] = useState(0);
  const [feedback, setFeedback] = useState('');
  
  // Fetch verse data
  const { data: verseData, isLoading, error } = useQuery({
    queryKey: ['verse', reference],
    queryFn: async () => {
      // Extract version from reference or use default
      let ref = reference;
      let version = 'KJV';
      
      if (reference.includes('@')) {
        [ref, version] = reference.split('@');
      }
      
      const response = await axios.get(`/verses/${ref}/${version}`);
      return response.data.verse;
    }
  });
  
  // Initialize game when verse loads
  useEffect(() => {
    if (verseData && gameState === 'playing' && words.length === 0) {
      const verseWords = verseData.content.split(' ');
      setWords(verseWords.map(word => ({ text: word, revealed: false })));
      setTotalWords(verseWords.length);
    }
  }, [verseData, gameState, words.length]);
  
  // Start the game
  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setCurrentWordIndex(0);
    setUserInput('');
    setFeedback('');
  };
  
  // Handle word input
  const handleInputChange = (e) => {
    setUserInput(e.target.value);
  };
  
  // Submit word answer
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!verseData || words.length === 0) return;
    
    const currentWord = words[currentWordIndex].text.replace(/[.,;:!?()"\-]/g, '').toLowerCase();
    const userAnswer = userInput.trim().toLowerCase();
    
    if (userAnswer === currentWord) {
      // Correct answer
      const newWords = [...words];
      newWords[currentWordIndex].revealed = true;
      setWords(newWords);
      
      setScore(score + 1);
      setFeedback('✓ Correct!');
      
      // Move to next word or finish
      if (currentWordIndex < words.length - 1) {
        setCurrentWordIndex(currentWordIndex + 1);
        setUserInput('');
      } else {
        // Game completed
        setGameState('review');
        // Record completion in backend
        recordGameSession(true);
      }
    } else {
      // Incorrect answer
      setFeedback(`✗ Incorrect. The word is "${currentWord}"`);
      // Move to next word or finish
      if (currentWordIndex < words.length - 1) {
        setTimeout(() => {
          const newWords = [...words];
          newWords[currentWordIndex].revealed = true;
          setWords(newWords);
          setCurrentWordIndex(currentWordIndex + 1);
          setUserInput('');
          setFeedback('');
        }, 1500);
      } else {
        // Game completed
        setGameState('review');
        // Record completion in backend
        recordGameSession(false);
      }
    }
  };
  
  // Record game session
  const recordGameSession = async (completed) => {
    try {
      await axios.post('/review', {
        verseId: verseData.id,
        correct: completed
      });
      
      // Invalidate progress query to refresh dashboard
      queryClient.invalidateQueries(['userProgress']);
      queryClient.invalidateQueries(['dueVerses']);
    } catch (error) {
      console.error('Error recording game session:', error);
    }
  };
  
  // Render verse with blanks for unrevealed words
  const renderVerse = () => {
    if (!verseData || words.length === 0) return null;
    
    return (
      <div className="text-xl leading-relaxed mb-6 p-6 bg-gray-50 rounded-lg">
        {words.map((word, index) => (
          <span key={index} className="inline-block mr-2">
            {word.revealed || gameState === 'view' ? (
              word.text
            ) : (
              <span className="inline-block w-24 h-6 bg-gray-300 rounded mr-1"></span>
            )}
          </span>
        ))}
      </div>
    );
  };
  
  return (
    <div className="verse-detail-page">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          {verseData ? `${verseData.reference} (${verseData.versionId})` : 'Loading...'}
        </h1>
        <button 
          onClick={() => setGameState(gameState === 'view' ? 'playing' : 'view')}
          className="btn btn-outline"
        >
          {gameState === 'view' ? 'Play Game' : 'View Verse'}
        </button>
      </div>
      
      {isLoading ? (
        <div className="text-center py-12">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p>Loading verse...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">
          Error loading verse: {error.message}
        </div>
      ) : verseData ? (
        <>
          {gameState === 'view' ? (
            // View mode
            <div className="card">
              <div className="text-xl leading-relaxed mb-6 p-6 bg-gray-50 rounded-lg">
                {verseData.content}
              </div>
              
              <div className="flex flex-wrap gap-2 mb-6">
                <button 
                  onClick={startGame}
                  className="btn btn-primary"
                >
                  Practice This Verse
                </button>
                <button className="btn btn-outline">
                  Add to Favorites
                </button>
                <button className="btn btn-outline">
                  Share
                </button>
              </div>
              
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                <h3 className="font-bold text-blue-800 mb-2">About This Verse</h3>
                <p className="text-blue-700">
                  This verse is part of your review schedule. You've studied it {0} times and have 
                  it marked as {verseData.mastery_level === 3 ? 'Mastered' : 'Learning'}.
                </p>
              </div>
            </div>
          ) : gameState === 'playing' ? (
            // Game mode
            <div className="card">
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <span>Fill in the blanks:</span>
                  <span>Score: {score}/{totalWords}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-indigo-600 h-2.5 rounded-full" 
                    style={{ width: `${((currentWordIndex + (feedback ? 1 : 0)) / totalWords) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              {renderVerse()}
              
              {feedback && (
                <div className={`p-3 rounded mb-4 text-center ${
                  feedback.startsWith('✓') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {feedback}
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="mb-4">
                <div className="form-group">
                  <label className="form-label">
                    Enter word {currentWordIndex + 1} of {totalWords}:
                  </label>
                  <input
                    type="text"
                    value={userInput}
                    onChange={handleInputChange}
                    className="form-input"
                    autoFocus
                    disabled={!!feedback}
                  />
                </div>
                
                <button 
                  type="submit" 
                  className="btn btn-primary w-full"
                  disabled={!userInput.trim() || !!feedback}
                >
                  {feedback ? 'Next Word' : 'Submit'}
                </button>
              </form>
              
              <button 
                onClick={() => setGameState('view')}
                className="btn btn-outline w-full"
              >
                Exit Game
              </button>
            </div>
          ) : (
            // Review mode
            <div className="card text-center py-12">
              <div className="text-5xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold mb-2">Great Job!</h2>
              <p className="text-lg mb-6">
                You completed the practice session with a score of {score}/{totalWords}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={() => {
                    setGameState('playing');
                    startGame();
                  }}
                  className="btn btn-primary"
                >
                  Practice Again
                </button>
                <button 
                  onClick={() => setGameState('view')}
                  className="btn btn-outline"
                >
                  View Verse Details
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <p>Verse not found.</p>
        </div>
      )}
    </div>
  );
};

export default VerseDetail;