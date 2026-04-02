// src/frontend/src/pages/Home.js
// Home page for Templeman
import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-page">
      <section className="hero-section text-center py-12 mb-12">
        <h1 className="text-4xl md:text-6xl font-bold mb-4">Memorize Scripture</h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          The world's most advanced Bible memorization platform powered by spaced repetition and AI.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/register" className="btn btn-primary text-lg px-8 py-3">
            Get Started
          </Link>
          <Link to="/login" className="btn btn-outline text-lg px-8 py-3">
            Sign In
          </Link>
        </div>
      </section>

      <section className="features-section mb-16">
        <h2 className="text-3xl font-bold text-center mb-12">Why Templeman?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="card text-center">
            <div className="feature-icon bg-indigo-100 text-indigo-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🧠</span>
            </div>
            <h3 className="text-xl font-bold mb-2">Spaced Repetition</h3>
            <p className="text-gray-600">
              Our scientifically-proven system optimizes review timing for maximum retention.
            </p>
          </div>
          
          <div className="card text-center">
            <div className="feature-icon bg-sky-100 text-sky-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🎮</span>
            </div>
            <h3 className="text-xl font-bold mb-2">8 Game Modes</h3>
            <p className="text-gray-600">
              Engaging games designed to target different learning pathways and keep you motivated.
            </p>
          </div>
          
          <div className="card text-center">
            <div className="feature-icon bg-amber-100 text-amber-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🏆</span>
            </div>
            <h3 className="text-xl font-bold mb-2">Spiritual Milestones</h3>
            <p className="text-gray-600">
              Earn achievements tied to genuine spiritual disciplines, not arbitrary metrics.
            </p>
          </div>
        </div>
      </section>

      <section className="quote-section bg-indigo-50 dark:bg-indigo-900 rounded-2xl p-8 mb-16 text-center">
        <blockquote className="text-2xl italic mb-4">
          "Thy word have I hid in mine heart, that I might not sin against thee."
        </blockquote>
        <cite className="text-lg font-medium">— Psalm 119:11 (KJV)</cite>
      </section>

      <section className="cta-section text-center py-12">
        <h2 className="text-3xl font-bold mb-4">Start Your Memorization Journey</h2>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Join thousands of Christians worldwide who are hiding God's Word in their hearts.
        </p>
        <Link to="/register" className="btn btn-primary text-lg px-8 py-3">
          Create Free Account
        </Link>
      </section>
    </div>
  );
};

export default Home;