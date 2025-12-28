-- ===========================================
-- Constella Database Schema
-- ===========================================
-- Run this in Supabase SQL Editor to set up the database
-- https://supabase.com/dashboard/project/_/sql

-- -------------------------------------------
-- 1. Enable Required Extensions
-- -------------------------------------------

CREATE EXTENSION IF NOT EXISTS vector;  -- For pgvector (semantic search)

-- -------------------------------------------
-- 2. Create ENUM Types
-- -------------------------------------------

-- User class/role type
CREATE TYPE user_class AS ENUM (
  'Backend Architect',
  'Frontend Engineer',
  'AI Researcher',
  'Data Scientist',
  'DevOps Engineer',
  'Mobile Developer',
  'Indie Hacker',
  'Product Designer',
  'Engineering Manager',
  'Student'
);

-- Signal status type
CREATE TYPE signal_status AS ENUM (
  'OPEN_PROTOCOL',  -- Open to connect/chat
  'BETA_MODE',      -- Learning/transitioning
  'UPLINK'          -- Senior, willing to mentor
);

-- Artifact status type
CREATE TYPE artifact_status AS ENUM (
  'LIVE',      -- Deployed and running
  'BUILDING',  -- Work in progress
  'CONCEPT'    -- Idea stage
);

-- Link status type
CREATE TYPE link_status AS ENUM (
  'PENDING',
  'ACCEPTED',
  'DECLINED'
);

-- -------------------------------------------
-- 3. Create Tables
-- -------------------------------------------

-- Users table
CREATE TABLE users (
  -- Primary Identity
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- Auth (from Supabase Auth)
  auth_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  auth_provider TEXT NOT NULL,
  email TEXT,

  -- Public Profile
  call_sign TEXT NOT NULL,
  class user_class NOT NULL,
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  signal_status signal_status NOT NULL DEFAULT 'OPEN_PROTOCOL',

  -- Location (Privacy Protected - fuzzy coordinates)
  location_city TEXT NOT NULL,
  location_country TEXT NOT NULL,
  location_timezone TEXT,
  location_lat FLOAT NOT NULL,
  location_lng FLOAT NOT NULL,

  -- AI Search
  searchable_context TEXT,
  bio_embedding VECTOR(768),

  -- Activity
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  is_visible BOOLEAN DEFAULT TRUE
);

-- Artifacts table (one per user)
CREATE TABLE artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- Owner (one-to-one with users)
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Project Details
  project_name TEXT NOT NULL,
  status artifact_status NOT NULL,
  one_liner TEXT NOT NULL,
  tech_tags TEXT[] NOT NULL DEFAULT '{}',

  -- Links (optional)
  source_url TEXT,
  live_url TEXT,
  snapshot_url TEXT
);

-- Echoes table (anonymous acknowledgments)
CREATE TABLE echoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- Participants
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Privacy: only show sender's city
  sender_city TEXT NOT NULL,

  -- Prevent self-echo
  CONSTRAINT no_self_echo CHECK (sender_id != receiver_id)
);

-- Symbiotic Links table (connection requests)
CREATE TABLE symbiotic_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- Participants
  requester_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Status
  status link_status NOT NULL DEFAULT 'PENDING',

  -- Optional message
  message TEXT,

  -- Prevent self-links
  CONSTRAINT no_self_link CHECK (requester_id != target_id)
);

-- -------------------------------------------
-- 4. Create Indexes
-- -------------------------------------------

-- Users indexes
CREATE INDEX idx_users_embedding ON users
  USING ivfflat (bio_embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_users_location ON users (location_country, location_city);
CREATE INDEX idx_users_class ON users (class);
CREATE INDEX idx_users_signal ON users (signal_status);
CREATE INDEX idx_users_visible ON users (is_visible) WHERE is_visible = TRUE;
CREATE INDEX idx_users_auth ON users (auth_id);

-- Echoes indexes
CREATE INDEX idx_echoes_receiver ON echoes (receiver_id, created_at DESC);
CREATE INDEX idx_echoes_sender ON echoes (sender_id, created_at DESC);

-- Note: Rate limiting (1 echo per sender-receiver pair per day)
-- is handled in application code via hasEchoedToday() function

-- Symbiotic links indexes
CREATE UNIQUE INDEX idx_links_unique_pair ON symbiotic_links (
  LEAST(requester_id, target_id),
  GREATEST(requester_id, target_id)
);
CREATE INDEX idx_links_target_pending ON symbiotic_links (target_id)
  WHERE status = 'PENDING';

-- -------------------------------------------
-- 5. Create Trigger Functions
-- -------------------------------------------

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables with updated_at
CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER artifacts_updated_at
  BEFORE UPDATE ON artifacts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER symbiotic_links_updated_at
  BEFORE UPDATE ON symbiotic_links
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- -------------------------------------------
-- 6. Row Level Security (RLS)
-- -------------------------------------------

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE echoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE symbiotic_links ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Visible users are viewable by everyone"
  ON users FOR SELECT
  USING (is_visible = TRUE);

CREATE POLICY "Users can view own profile even if hidden"
  ON users FOR SELECT
  USING (auth.uid() = auth_id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = auth_id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = auth_id);

-- Artifacts policies
CREATE POLICY "Artifacts are viewable by everyone"
  ON artifacts FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can insert own artifact"
  ON artifacts FOR INSERT
  WITH CHECK (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "Users can update own artifact"
  ON artifacts FOR UPDATE
  USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "Users can delete own artifact"
  ON artifacts FOR DELETE
  USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

-- Echoes policies
CREATE POLICY "Users can see received echoes"
  ON echoes FOR SELECT
  USING (receiver_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "Users can see sent echoes"
  ON echoes FOR SELECT
  USING (sender_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "Users can send echoes"
  ON echoes FOR INSERT
  WITH CHECK (sender_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

-- Symbiotic links policies
CREATE POLICY "Users can see own link requests"
  ON symbiotic_links FOR SELECT
  USING (
    requester_id IN (SELECT id FROM users WHERE auth_id = auth.uid()) OR
    target_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
  );

CREATE POLICY "Users can create link requests"
  ON symbiotic_links FOR INSERT
  WITH CHECK (requester_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "Target can update link status"
  ON symbiotic_links FOR UPDATE
  USING (target_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

-- -------------------------------------------
-- 7. Database Functions for Search
-- -------------------------------------------

-- Semantic search function using pgvector
CREATE OR REPLACE FUNCTION search_users(
  query_embedding VECTOR(768),
  filter_class user_class[] DEFAULT NULL,
  filter_signal signal_status[] DEFAULT NULL,
  filter_location TEXT DEFAULT NULL,
  match_limit INT DEFAULT 20
)
RETURNS TABLE (
  id UUID,
  call_sign TEXT,
  class user_class,
  tech_stack TEXT[],
  signal_status signal_status,
  location_city TEXT,
  location_country TEXT,
  location_lat FLOAT,
  location_lng FLOAT,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    u.id,
    u.call_sign,
    u.class,
    u.tech_stack,
    u.signal_status,
    u.location_city,
    u.location_country,
    u.location_lat,
    u.location_lng,
    1 - (u.bio_embedding <=> query_embedding) AS similarity
  FROM users u
  WHERE
    u.is_visible = TRUE
    AND u.bio_embedding IS NOT NULL
    AND (filter_class IS NULL OR u.class = ANY(filter_class))
    AND (filter_signal IS NULL OR u.signal_status = ANY(filter_signal))
    AND (filter_location IS NULL OR
         u.location_city ILIKE '%' || filter_location || '%' OR
         u.location_country ILIKE '%' || filter_location || '%')
  ORDER BY u.bio_embedding <=> query_embedding
  LIMIT match_limit;
END;
$$;

-- Function to get user with their artifact
CREATE OR REPLACE FUNCTION get_user_with_artifact(user_id UUID)
RETURNS JSON
LANGUAGE plpgsql
AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'id', u.id,
    'call_sign', u.call_sign,
    'class', u.class,
    'tech_stack', u.tech_stack,
    'signal_status', u.signal_status,
    'location_city', u.location_city,
    'location_country', u.location_country,
    'location_lat', u.location_lat,
    'location_lng', u.location_lng,
    'last_active_at', u.last_active_at,
    'artifact', CASE
      WHEN a.id IS NOT NULL THEN json_build_object(
        'id', a.id,
        'project_name', a.project_name,
        'status', a.status,
        'one_liner', a.one_liner,
        'tech_tags', a.tech_tags,
        'source_url', a.source_url,
        'live_url', a.live_url,
        'snapshot_url', a.snapshot_url
      )
      ELSE NULL
    END
  ) INTO result
  FROM users u
  LEFT JOIN artifacts a ON a.user_id = u.id
  WHERE u.id = user_id AND u.is_visible = TRUE;

  RETURN result;
END;
$$;

-- Function to get all users for globe display
CREATE OR REPLACE FUNCTION get_all_visible_users()
RETURNS TABLE (
  id UUID,
  call_sign TEXT,
  class user_class,
  tech_stack TEXT[],
  signal_status signal_status,
  location_city TEXT,
  location_country TEXT,
  location_lat FLOAT,
  location_lng FLOAT,
  last_active_at TIMESTAMPTZ,
  has_artifact BOOLEAN
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    u.id,
    u.call_sign,
    u.class,
    u.tech_stack,
    u.signal_status,
    u.location_city,
    u.location_country,
    u.location_lat,
    u.location_lng,
    u.last_active_at,
    EXISTS(SELECT 1 FROM artifacts a WHERE a.user_id = u.id) AS has_artifact
  FROM users u
  WHERE u.is_visible = TRUE
  ORDER BY u.last_active_at DESC;
END;
$$;
