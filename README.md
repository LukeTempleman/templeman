# TEMPLEMAN
## Advanced Bible Memorization Platform

![Templeman Logo](src/frontend/public/icons/icon-192x192.png)

Templeman is the world's most advanced Bible memorization platform, combining proven learning techniques with modern technology to help Christians hide God's Word in their hearts.

## Features

### 📚 Comprehensive Bible Content
- Integration with YouVersion Bible API for 2,000+ translations
- Access to Scripture in hundreds of languages
- Verse caching for offline study

### 🧠 Spaced Repetition System
- Scientifically-proven SM-2 algorithm for optimal retention
- Smart review scheduling based on your recall performance
- Mastery tracking for every verse you study

### 🎮 8 Distinct Game Modes
1. **Fill in the Blank** - Type missing words to complete verses
2. **Multiple Choice** - Select correct words from options
3. **Word Blitz** - Quickly type words before time runs out
4. **Lightning Round** - Fast-paced verse completion challenges
5. **Passage Recall** - Reconstruct entire passages from memory
6. **Verse Hunt** - Find verses based on clues and context
7. **Memory Match** - Match verse references with content
8. **Voice Recall** - Speak verses aloud for audio recognition

### 🏆 Spiritual Gamification
- Experience Points (XP) for all activities
- Meaningful achievements tied to spiritual disciplines
- Leaderboards and community challenges
- Level progression system

### ⛪ Church Platform
- Verified organizational presence for churches
- Congregation-wide verse programs
- Announcements and community engagement
- City of Light global challenges

### 👨‍👩‍👧 Family Mode
- Child-safe memorization experience
- Simplified game interfaces for younger learners
- Parental controls and supervision
- Verse assignment and progress tracking

### 📱 Progressive Web App
- Works on any device with a modern browser
- Installable on mobile devices
- Offline capability for continued study
- Push notifications for reminders

## Technical Architecture

### Backend
- **Node.js** with Express.js RESTful API
- **PostgreSQL** database with comprehensive schema
- **JWT** authentication with secure tokens
- **YouVersion API** integration for Bible content

### Frontend
- **React** with functional components and hooks
- **React Router** for client-side routing
- **TanStack Query** for server state management
- **Responsive Design** for all device sizes
- **PWA** capabilities for mobile experience

### Database Schema
The application includes tables for:
- Users and authentication
- Churches and community features
- Verses and memorization tracking
- Game sessions and progress
- Achievements and rewards
- Family relationships and parental controls
- Notifications and communications

## Getting Started

### Prerequisites
- Node.js 14+
- PostgreSQL 12+
- YouVersion API key

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd templeman

# Install dependencies
npm install

# Set up environment variables
cp src/backend/config/.env.example src/backend/config/.env
# Edit .env with your configuration

# Run database migrations
# (SQL scripts in /sql directory)

# Start the development server
npm run dev
```

### API Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/verses/:reference` - Get verse content
- `GET /api/progress` - Get user progress
- `POST /api/review` - Record review session
- `GET /api/achievements` - Get all achievements
- `POST /api/churches` - Create church
- `POST /api/family/profiles` - Create family profile

## Development Guidelines

Following the Zero-Slop System Prompt:
1. **No Silent Failures** - Every API call handles errors appropriately
2. **Complete Features** - All 10 layers implemented for each component
3. **Production Ready** - Code ships to real users on Monday morning
4. **Full Error Handling** - Try/catch blocks on every async operation
5. **User Feedback** - Toast notifications for all actions
6. **Loading States** - Skeleton loaders for all async operations
7. **Empty States** - Proper handling when no data exists
8. **Accessibility** - WCAG compliant interfaces

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Based on requirements from Templeman Requirements Specification v1.0
- Implements Zero-Slop System Prompt v2.0 standards
- Integrates with YouVersion Bible API by Life.Church

---
*"Thy word have I hid in mine heart, that I might not sin against thee." - Psalm 119:11 (KJV)*