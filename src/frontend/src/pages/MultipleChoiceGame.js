// src/frontend/src/pages/MultipleChoiceGame.js
// Multiple Choice game mode for Templeman
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const MultipleChoiceGame = () => {
  const { reference } = useParams();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  
  // Mock questions for demonstration
  const questions = [
    {
      verseText: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
      missingWordPosition: 3,
      options: ["hated", "ignored", "loved", "forgot"],
      correctAnswer: 2
    },
    {
      verseText: "In the beginning God created the heaven and the earth. And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters. And God said, Let there be ____, and there was light.",
      missingWordPosition: 18,
      options: ["sun", "light", "stars", "fire"],
      correctAnswer: 1
    }
  ];
  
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
  
  const currentQ = questions[currentQuestion] || questions[0];
  
  const handleSelectOption = (optionIndex) => {
    if (showFeedback) return;
    
    setSelectedOption(optionIndex);
    
    // Check if correct
    const isCorrect = optionIndex === currentQ.correctAnswer;
    
    if (isCorrect) {
      setScore(score + 1);
    }
    
    setShowFeedback(true);
    
    // Move to next question after delay
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedOption(null);
        setShowFeedback(false);
      } else {
        setGameCompleted(true);
      }
    }, 1500);
  };
  
  const restartGame = () => {
    setCurrentQuestion(0);
    setSelectedOption(null);
    setShowFeedback(false);
    setScore(0);
    setGameCompleted(false);
  };
  
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="loading-spinner mx-auto mb-4"></div>
        <p>Loading verse...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="alert alert-error">
        Error loading verse: {error.message}
      </div>
    );
  }
  
  return (
    <div className="multiple-choice-game">
      <h1 className="text-3xl font-bold mb-2">Multiple Choice</h1>
      <p className="text-gray-600 mb-6">Select the correct word to complete the verse</p>
      
      {gameCompleted ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">🎯</div>
          <h2 className="text-2xl font-bold mb-2">Game Completed!</h2>
          <p className="text-lg mb-2">Your score: {score} out of {questions.length}</p>
          <p className="text-gray-600 mb-6">
            {score === questions.length ? 'Perfect score! Excellent memory work!' : 
             score >= questions.length/2 ? 'Good job! Keep practicing to improve.' : 
             'Keep studying - you\'ll get better with practice!'}
          </p>
          <button 
            onClick={restartGame}
            className="btn btn-primary"
          >
            Play Again
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="mb-6">
            <div className="flex justify-between mb-2">
              <span>Question {currentQuestion + 1} of {questions.length}</span>
              <span>Score: {score}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-indigo-600 h-2.5 rounded-full" 
                style={{ width: `${((currentQuestion + (showFeedback ? 1 : 0)) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>
          
          <div className="text-xl leading-relaxed mb-6 p-6 bg-gray-50 rounded-lg">
            {currentQ.verseText.split(' ').map((word, index) => (
              <span key={index} className="inline-block mr-2">
                {index === currentQ.missingWordPosition ? (
                  <span className="inline-block w-24 h-6 bg-gray-300 rounded mr-1"></span>
                ) : word}
              </span>
            ))}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {currentQ.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleSelectOption(index)}
                disabled={showFeedback}
                className={`btn py-4 text-lg ${
                  showFeedback
                    ? index === currentQ.correctAnswer
                      ? 'btn-success'
                      : selectedOption === index
                      ? 'btn-error'
                      : 'btn-outline'
                    : selectedOption === index
                    ? 'btn-primary'
                    : 'btn-outline'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          
          {showFeedback && (
            <div className={`p-4 rounded mb-4 text-center ${
              selectedOption === currentQ.correctAnswer 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {selectedOption === currentQ.correctAnswer 
                ? '✓ Correct! Well done.' 
                : `✗ Incorrect. The answer is "${currentQ.options[currentQ.correctAnswer]}"`}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MultipleChoiceGame;