-- sql/schema.sql
-- Templeman Database Schema
-- Version 1.0

-- Drop existing tables if they exist (for development purposes)
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS family_members;
DROP TABLE IF EXISTS family_profiles;
DROP TABLE IF EXISTS achievements_unlocked;
DROP TABLE IF EXISTS achievements;
DROP TABLE IF EXISTS church_announcements;
DROP TABLE IF EXISTS church_members;
DROP TABLE IF EXISTS churches;
DROP TABLE IF EXISTS game_sessions;
DROP TABLE IF EXISTS verse_progress;
DROP TABLE IF EXISTS verses;
DROP TABLE IF EXISTS user_preferences;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    profile_picture_url TEXT,
    xp_points INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    is_email_verified BOOLEAN DEFAULT FALSE,
    is_family_child BOOLEAN DEFAULT FALSE,
    family_parent_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Churches table
CREATE TABLE churches (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    website_url VARCHAR(255),
    logo_url TEXT,
    verification_status VARCHAR(20) DEFAULT 'pending', -- pending, verified, rejected
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Church members table
CREATE TABLE church_members (
    id SERIAL PRIMARY KEY,
    church_id INTEGER REFERENCES churches(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'member', -- member, admin, moderator
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(church_id, user_id)
);

-- Church announcements table
CREATE TABLE church_announcements (
    id SERIAL PRIMARY KEY,
    church_id INTEGER REFERENCES churches(id) ON DELETE CASCADE,
    author_id INTEGER REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    pinned BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Verses table (cache for YouVersion API content)
CREATE TABLE verses (
    id SERIAL PRIMARY KEY,
    version_id VARCHAR(20) NOT NULL, -- e.g., "KJV", "ESV"
    book VARCHAR(50) NOT NULL,
    chapter INTEGER NOT NULL,
    verse_start INTEGER NOT NULL,
    verse_end INTEGER, -- for passages spanning multiple verses
    content TEXT NOT NULL,
    youversion_url VARCHAR(255),
    reference VARCHAR(100) NOT NULL, -- e.g., "John 3:16"
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(version_id, book, chapter, verse_start, verse_end)
);

-- Verse progress table (spaced repetition system)
CREATE TABLE verse_progress (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    verse_id INTEGER REFERENCES verses(id) ON DELETE CASCADE,
    ease_factor NUMERIC(3,2) DEFAULT 2.5, -- SM-2 algorithm factor
    interval_days INTEGER DEFAULT 0, -- Days until next review
    repetitions INTEGER DEFAULT 0, -- Number of times reviewed
    review_count INTEGER DEFAULT 0, -- Total reviews
    correct_count INTEGER DEFAULT 0, -- Correct recalls
    mastery_level INTEGER DEFAULT 0, -- 0: new, 1: learning, 2: reviewed, 3: mastered
    next_review_date DATE,
    last_reviewed TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, verse_id)
);

-- Game sessions table
CREATE TABLE game_sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    game_mode VARCHAR(50) NOT NULL, -- fill_blank, multiple_choice, etc.
    verse_id INTEGER REFERENCES verses(id),
    score INTEGER DEFAULT 0,
    duration_seconds INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Achievements table
CREATE TABLE achievements (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL, -- spiritual_growth, consistency, community, etc.
    xp_reward INTEGER DEFAULT 0,
    icon_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Unlocked achievements table
CREATE TABLE achievements_unlocked (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    achievement_id INTEGER REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, achievement_id)
);

-- Family profiles table
CREATE TABLE family_profiles (
    id SERIAL PRIMARY KEY,
    parent_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    child_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(parent_user_id, child_user_id)
);

-- Family members table
CREATE TABLE family_members (
    id SERIAL PRIMARY KEY,
    family_profile_id INTEGER REFERENCES family_profiles(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    relationship VARCHAR(50), -- parent, child, sibling, etc.
    approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User preferences table
CREATE TABLE user_preferences (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    theme VARCHAR(20) DEFAULT 'light', -- light, dark
    default_bible_version VARCHAR(20) DEFAULT 'KJV',
    daily_reminder_time TIME,
    notifications_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info', -- info, success, warning, error
    is_read BOOLEAN DEFAULT FALSE,
    related_entity_type VARCHAR(50), -- verse, achievement, church, etc.
    related_entity_id INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample achievements for initial setup
INSERT INTO achievements (name, description, category, xp_reward) VALUES
('First Steps', 'Complete your first memorization session', 'spiritual_growth', 100),
('Consistency King', 'Practice for 7 days in a row', 'consistency', 250),
('Memory Master', 'Master 10 verses completely', 'spiritual_growth', 500),
('Community Builder', 'Join your first church community', 'community', 150),
('Verse Explorer', 'Memorize a verse from every book of the Bible', 'spiritual_growth', 1000),
('Early Bird', 'Complete a session before 8 AM', 'consistency', 75),
('Night Owl', 'Complete 5 sessions after 10 PM', 'consistency', 125),
('Perfect Recall', 'Recall 10 verses perfectly in a row', 'spiritual_growth', 300);

-- Create indexes for performance optimization
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_church_members_user_id ON church_members(user_id);
CREATE INDEX idx_church_members_church_id ON church_members(church_id);
CREATE INDEX idx_verse_progress_user_id ON verse_progress(user_id);
CREATE INDEX idx_verse_progress_next_review ON verse_progress(next_review_date);
CREATE INDEX idx_game_sessions_user_id ON game_sessions(user_id);
CREATE INDEX idx_achievements_unlocked_user_id ON achievements_unlocked(user_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);

-- Create updated_at triggers for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_churches_updated_at BEFORE UPDATE ON churches
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_church_announcements_updated_at BEFORE UPDATE ON church_announcements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_verse_progress_updated_at BEFORE UPDATE ON verse_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();