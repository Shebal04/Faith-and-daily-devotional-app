-- ==========================================================
-- FAITH & DAILY DEVOTIONAL DATABASE SCHEMA (SUPABASE)
-- ==========================================================
-- Run this script in the SQL Editor of your Supabase project.
-- It sets up bookmarks, prayers, comment tracking, consecutive streaks, and AI chat histories.

-- Clean slate (optional reset)
-- DROP TABLE IF EXISTS comments;
-- DROP TABLE IF EXISTS prayers_prayed;
-- DROP TABLE IF EXISTS prayers;
-- DROP TABLE IF EXISTS bookmarks;
-- DROP TABLE IF EXISTS user_streaks;
-- DROP TABLE IF EXISTS chat_messages;

-- 1. USER STREAKS TABLE
CREATE TABLE user_streaks (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    streak_count INTEGER NOT NULL DEFAULT 1,
    last_active_date DATE NOT NULL DEFAULT CURRENT_DATE,
    reading_progress INTEGER NOT NULL DEFAULT 0 CHECK (reading_progress BETWEEN 0 AND 100),
    unlocked_milestones TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. BOOKMARKS TABLE (Saved Scriptures)
CREATE TABLE bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    text TEXT NOT NULL,
    reference TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. PRAYERS TABLE (Diary & Community Requests)
CREATE TABLE prayers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    author_name TEXT NOT NULL DEFAULT 'Anonymous',
    avatar_initials TEXT NOT NULL DEFAULT 'AN',
    text TEXT NOT NULL,
    mood TEXT NOT NULL DEFAULT 'Peaceful',
    emoji TEXT NOT NULL DEFAULT '🌿',
    is_private BOOLEAN NOT NULL DEFAULT true,
    answered BOOLEAN NOT NULL DEFAULT false,
    pray_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. PRAYERS PLAYED TABLE (Tracks who clicked "Pray" on public request)
CREATE TABLE prayers_prayed (
    prayer_id UUID REFERENCES prayers(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    PRIMARY KEY (prayer_id, user_id)
);

-- 5. COMMENTS TABLE (Wall Encouragement replies)
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prayer_id UUID NOT NULL REFERENCES prayers(id) ON DELETE CASCADE,
    author_name TEXT NOT NULL DEFAULT 'Anonymous',
    text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. AI CHAT MESSAGES TABLE (Conversation History)
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    sender TEXT NOT NULL CHECK (sender IN ('user', 'ai')),
    text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==========================================================
-- ROW LEVEL SECURITY (RLS) & POLICIES
-- ==========================================================
-- For easy development & preview, these policies allow anyone using the 
-- API Anon Key to access and write. For production, lock them down with `auth.uid()`.

ALTER TABLE user_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE prayers ENABLE ROW LEVEL SECURITY;
ALTER TABLE prayers_prayed ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Creating permissive RLS policies (Perfect for Anonymous Developer Preview)
CREATE POLICY "Allow public read/write access for user_streaks" ON user_streaks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write access for bookmarks" ON bookmarks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write access for prayers" ON prayers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write access for prayers_prayed" ON prayers_prayed FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write access for comments" ON comments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write access for chat_messages" ON chat_messages FOR ALL USING (true) WITH CHECK (true);

-- ==========================================================
-- PERFORMANCE INDEXES (High efficiency searches)
-- ==========================================================
CREATE INDEX idx_prayers_private ON prayers(is_private);
CREATE INDEX idx_comments_prayer ON comments(prayer_id);
CREATE INDEX idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX idx_chat_user ON chat_messages(user_id, created_at);

-- ==========================================================
-- INITIAL DATA SEEDING (Gives community wall posts on launch)
-- ==========================================================
INSERT INTO prayers (id, user_id, author_name, avatar_initials, text, mood, emoji, is_private, pray_count, created_at)
VALUES 
(
    'd1db2654-e69b-4395-93bb-e33a5cb450c1',
    '00000000-0000-0000-0000-000000000000',
    'Sarah K.',
    'SK',
    'Please pray for my mother who is undergoing heart surgery tomorrow morning. We are placing our faith in the hands of the Great Physician.',
    'Healing',
    '❤️',
    false,
    42,
    now() - INTERVAL '2 hours'
),
(
    'c2c1c654-f88a-4933-911b-c33a5cb450c2',
    '00000000-0000-0000-0000-000000000000',
    'Brother David',
    'BD',
    'Lifting up all students going through final examinations this week. Praying for peace of mind, sharp memories, and quiet confidence.',
    'Wisdom',
    '🔍',
    false,
    19,
    now() - INTERVAL '4 hours'
),
(
    'b3b3b654-a99b-4922-811c-d33a5cb450c3',
    '00000000-0000-0000-0000-000000000000',
    'Anonymous',
    'AN',
    'I am struggling with deep feelings of exhaustion and stress. I ask for prayers of refreshment, peace, and spiritual strength.',
    'Peace',
    '🌿',
    false,
    56,
    now() - INTERVAL '6 hours'
);

INSERT INTO comments (prayer_id, author_name, text, created_at)
VALUES (
    'd1db2654-e69b-4395-93bb-e33a5cb450c1',
    'Pastor Tom',
    'We are standing in agreement with you for a successful surgery, Sarah! God is with her.',
    now() - INTERVAL '1 hour'
);
