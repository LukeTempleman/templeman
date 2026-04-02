// src/frontend/src/pages/WordBlitzGame.js
// Word Blitz game mode for Templeman
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const WordBlitzGame = () => {
  const { reference } = useParams();
  const [timeLeft, setTimeLeft] = useState(60); // 60 seconds
  const [isActive, setIsActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [words, setWords] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const inputRef = useRef(null);
  
  // Fetch verse data
  const { data: verseData, isLoading, error } = useQuery({
    queryKey: ['verse', reference],
    queryFn: async () => {
      let ref = reference;
      let version = 'KJV';
      
      if (reference.includes('@')) {
        [ref, version] = reference.split('@');
      }
      
      const response = await axios.get(`/verses/${ref}/${version}`);
      return response.data.verse;
    },
    enabled: !!reference
  });
  
  // Timer effect
  useEffect(() => {
    let interval = null;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft => timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      setGameOver(true);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);
  
  // Initialize words when verse loads
  useEffect(() => {
    if (verseData && words.length === 0) {
      const verseWords = verseData.content.split(' ')
        .map(word => word.replace(/[.,;:!?()"\-]/g, ''))
        .filter(word => word.length > 0);
      setWords(verseWords);
    }
  }, [verseData, words.length]);
  
  // Focus input when game starts
  useEffect(() => {
    if (isActive && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isActive]);
  
  const startGame = () => {
    setIsActive(true);
    setGameOver(false);
    setTimeLeft(60);
    setScore(0);
    setStreak(0);
    setMultiplier(1);
    setUserInput('');
  };
  
  const handleInputChange = (e) => {
    setUserInput(e.target.value);
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!isActive || gameOver) return;
    
    const currentWord = userInput.trim().toLowerCase();
    
    // Check if word exists in verse
    if (words.map(w => w.toLowerCase()).includes(currentWord)) {
      // Correct word
      const points = 10 * multiplier;
      setScore(score + points);
      setStreak(streak + 1);
      
      // Increase multiplier for streaks
      if (streak > 0 && streak % 3 === 0) {
        setMultiplier(Math.min(multiplier + 1, 5)); // Max 5x multiplier
      }
      
      // Clear input
      setUserInput('');
    } else if (currentWord.length > 0) {
      // Incorrect word - reset streak
      setStreak(0);
      setMultiplier(1);
      setUserInput('');
    }
  };
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };
  
  return (
    <div className="word-blitz-game">
      <h1 className="text-3xl font-bold mb-2">Word Blitz</h1>
      <p className="text-gray-600 mb-6">Type as many words from the verse as you can in 60 seconds!</p>
      
      {isLoading ? (
        <div className="text-center py-12">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p>Loading verse...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">
          Error loading verse: {error.message}
        </div>
      ) : (
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-3xl font-bold text-red-600">{formatTime(timeLeft)}</div>
              <div className="text-gray-600">Time Left</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-3xl font-bold text-green-600">{score}</div>
              <div className="text-gray-600">Score</div>
            </div>
            
            <div className="text-center p-4 bg-amber-50 rounded-lg">
              <div className="text-3xl font-bold text-amber-600">{multiplier}x</div>
              <div className="text-gray-600">Multiplier</div>
            </div>
          </div>
          
          {gameOver ? (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">⏱️</div>
              <h2 className="text-2xl font-bold mb-2">Time's Up!</h2>
              <p className="text-lg mb-2">Final Score: {score}</p>
              <p className="text-gray-600 mb-6">
                {score > 300 ? 'Amazing! You\'re a Scripture sprinter!' : 
                 score > 200 ? 'Great job! Your word recall is strong!' : 
                 score > 100 ? 'Good effort! Keep practicing for better scores.' : 
                 'Keep practicing to improve your speed and accuracy!'}
              </p>
              <button 
                onClick={startGame}
                className="btn btn-primary"
              >
                Play Again
              </button>
            </div>
          ) : (
            <>
              {!isActive ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">⚡</div>
                  <h2 className="text-2xl font-bold mb-4">Ready to Blitz?</h2>
                  <p className="text-gray-600 mb-6">
                    You'll have 60 seconds to type as many words as possible from:<br/>
                    <span className="font-bold">{verseData?.reference}</span>
                  </p>
                  <button 
                    onClick={startGame}
                    className="btn btn-primary"
                  >
                    Start Game
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="font-bold mb-2">{verseData?.reference}</div>
                    <div className="text-gray-600 italic">
                      "{verseData?.content}"
                    </div>
                  </div>
                  
                  <form onSubmit={handleSubmit} className="mb-4">
                    <div className="form-group">
                      <label className="form-label">
                        Type words from the verse:
                      </label>
                      <input
                        ref={inputRef}
                        type="text"
                        value={userInput}
                        onChange={handleInputChange}
                        className="form-input"
                        placeholder="Type words here..."
                      />
                    </div>
                    
                    <div className="flex justify-between items-center mt-2">
                      <div className="text-sm text-gray-600">
                        Streak: {streak} words
                      </div>
                      <button 
                        type="submit" 
                        className="btn btn-primary"
                      >
                        Submit Word
                      </button>
                    </div>
                  </form>
                  
                  <div className="text-center text-sm text-gray-500 mt-4">
                    Tip: Words must be from the verse above. Each correct word gives you points!
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default WordBlitzGame;