// src/frontend/src/components/GameModeSelector.js
// Game mode selector component for Templeman
import React from 'react';
import { Link } from 'react-router-dom';

const GameModeSelector = ({ verseReference }) => {
  const gameModes = [
    {
      id: 'fill_blank',
      name: 'Fill in the Blank',
      description: 'Type missing words to complete the verse',
      icon: '🔤',
      path: `/verses/${verseReference}`
    },
    {
      id: 'multiple_choice',
      name: 'Multiple Choice',
      description: 'Choose the correct word from options',
      icon: '📝',
      path: `/verses/${verseReference}/multiple-choice`
    },
    {
      id: 'word_blitz',
      name: 'Word Blitz',
      description: 'Quickly type words before time runs out',
      icon: '⚡',
      path: `/verses/${verseReference}/word-blitz`
    },
    {
      id: 'lightning_round',
      name: 'Lightning Round',
      description: 'Fast-paced verse completion challenge',
      icon: '🔥',
      path: `/verses/${verseReference}/lightning-round`
    },
    {
      id: 'passage_recall',
      name: 'Passage Recall',
      description: 'Reconstruct entire passages from memory',
      icon: '📖',
      path: `/verses/${verseReference}/passage-recall`
    },
    {
      id: 'verse_hunt',
      name: 'Verse Hunt',
      description: 'Find verses based on clues and context',
      icon: '🔍',
      path: `/verses/${verseReference}/verse-hunt`
    },
    {
      id: 'memory_match',
      name: 'Memory Match',
      description: 'Match verse references with content',
      icon: '🧩',
      path: `/verses/${verseReference}/memory-match`
    },
    {
      id: 'voice_recall',
      name: 'Voice Recall',
      description: 'Speak verses aloud for audio recognition',
      icon: '🎤',
      path: `/verses/${verseReference}/voice-recall`
    }
  ];

  return (
    <div className="game-mode-selector">
      <h2 className="text-2xl font-bold mb-4">Practice Modes</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {gameModes.map((mode) => (
          <Link 
            key={mode.id} 
            to={mode.path}
            className="card block hover:shadow-lg transition-shadow"
          >
            <div className="text-3xl mb-2">{mode.icon}</div>
            <h3 className="font-bold text-lg mb-1">{mode.name}</h3>
            <p className="text-gray-600 text-sm">{mode.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default GameModeSelector;