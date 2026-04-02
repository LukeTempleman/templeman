// src/frontend/src/pages/LightningRoundGame.js
// Lightning Round game mode for Templeman
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const LightningRoundGame = () => {
  const { reference } = useParams();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10); // 10 seconds per question
  const [gameOver, setGameOver] = useState(false);
  const [questions, setQuestions] = useState([]);
  
  // Mock questions for demonstration
  const mockQuestions = [
    {
      text: "For God so _____ the world, that he gave his only begotten Son...",
      blankPosition: 3,
      answer: "loved",
      options: ["hated", "ignored", "loved", "created"]
    },
    {
      text: "...that whosoever _____ in him should not perish...",
      blankPosition: 1,
      answer: "believeth",
      options: ["trusts", "believeth", "follows", "knows"]
    },
    {
      text: "...but have everlasting _____.",
      blankPosition: 3,
      answer: "life",
      options: ["death", "life", "joy", "peace"]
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
  
  // Initialize questions when component mounts
  useEffect(() => {
    setQuestions(mockQuestions);
  }, []);
  
  // Timer effect
  useEffect(() => {
    let interval = null;
    
    if (!gameOver && questions.length > 0 && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft => timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && !showFeedback) {
      // Time's up - treat as wrong answer
      handleAnswerSubmission('');
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timeLeft, gameOver, questions.length, showFeedback]);
  
  const currentQuestion = questions[questionIndex] || mockQuestions[0];
  
  const handleInputChange = (e) => {
    setUserAnswer(e.target.value);
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    handleAnswerSubmission(userAnswer);
  };
  
  const handleAnswerSubmission = (answer) => {
    const correct = answer.trim().toLowerCase() === currentQuestion.answer.toLowerCase();
    setIsCorrect(correct);
    setShowFeedback(true);
    
    if (correct) {
      setScore(score + 1);
    }
    
    // Move to next question after delay
    setTimeout(() => {
      if (questionIndex < questions.length - 1) {
        setQuestionIndex(questionIndex + 1);
        setUserAnswer('');
        setShowFeedback(false);
        setTimeLeft(10);
      } else {
        setGameOver(true);
      }
    }, 1500);
  };
  
  const restartGame = () => {
    setQuestionIndex(0);
    setUserAnswer('');
    setShowFeedback(false);
    setIsCorrect(false);
    setScore(0);
    setTimeLeft(10);
    setGameOver(false);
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
    <div className="lightning-round-game">
      <h1 className="text-3xl font-bold mb-2">Lightning Round</h1>
      <p className="text-gray-600 mb-6">Quickly fill in the blanks before time runs out!</p>
      
      {gameOver ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">⏱️</div>
          <h2 className="text-2xl font-bold mb-2">Round Complete!</h2>
          <p className="text-lg mb-2">Your score: {score} out of {questions.length}</p>
          <p className="text-gray-600 mb-6">
            {score === questions.length ? 'Perfect! Lightning fast brain!' : 
             score >= questions.length/2 ? 'Good job! Your reflexes are sharp!' : 
             'Keep practicing to improve your speed!'}
          </p>
          <button 
            onClick={restartGame}
            className="btn btn-primary"
          >
            Play Again
          </button>
        </div>
      ) : questions.length > 0 ? (
        <div className="card">
          <div className="mb-6">
            <div className="flex justify-between mb-2">
              <span>Question {questionIndex + 1} of {questions.length}</span>
              <span>Score: {score}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="w-full bg-gray-200 rounded-full h-2.5 flex-1 mr-4">
                <div 
                  className="bg-red-600 h-2.5 rounded-full" 
                  style={{ width: `${(timeLeft / 10) * 100}%` }}
                ></div>
              </div>
              <div className="text-red-600 font-bold">{timeLeft}s</div>
            </div>
          </div>
          
          <div className="text-xl leading-relaxed mb-6 p-6 bg-gray-50 rounded-lg">
            {currentQuestion.text}
          </div>
          
          {showFeedback ? (
            <div className={`p-4 rounded mb-4 text-center ${
              isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {isCorrect ? '✓ Correct! Well done.' : `✗ Time's up or incorrect. The answer is "${currentQuestion.answer}"`}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mb-4">
              <div className="form-group">
                <label className="form-label">
                  Your answer:
                </label>
                <input
                  type="text"
                  value={userAnswer}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Type your answer..."
                  autoFocus
                />
              </div>
              
              <button 
                type="submit" 
                className="btn btn-primary w-full"
              >
                Submit Answer
              </button>
            </form>
          )}
          
          <div className="grid grid-cols-2 gap-2 mt-4">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleAnswerSubmission(option)}
                className="btn btn-outline"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p>Loading questions...</p>
        </div>
      )}
    </div>
  );
};

export default LightningRoundGame;