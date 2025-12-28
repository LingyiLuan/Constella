-- ===========================================
-- Migration: Allow Demo Users (no auth requirement)
-- ===========================================
-- This migration modifies the users table to allow demo/seed data
-- without requiring a real auth.users entry.
--
-- For production, you may want to revert this or add a check constraint
-- to ensure real users have valid auth_ids.

-- -------------------------------------------
-- 1. Drop the foreign key constraint on auth_id
-- -------------------------------------------
ALTER TABLE users
DROP CONSTRAINT IF EXISTS users_auth_id_fkey;

-- -------------------------------------------
-- 2. Make auth_id nullable for demo users
-- -------------------------------------------
ALTER TABLE users
ALTER COLUMN auth_id DROP NOT NULL;

-- -------------------------------------------
-- 3. Update RLS policy to handle null auth_id
-- -------------------------------------------
-- Drop old policy
DROP POLICY IF EXISTS "Users can view own profile even if hidden" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- Recreate with null-safe checks
CREATE POLICY "Users can view own profile even if hidden"
  ON users FOR SELECT
  USING (auth_id IS NOT NULL AND auth.uid() = auth_id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth_id IS NOT NULL AND auth.uid() = auth_id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  WITH CHECK (auth_id IS NOT NULL AND auth.uid() = auth_id);

-- -------------------------------------------
-- 4. Add index for demo user cleanup
-- -------------------------------------------
CREATE INDEX IF NOT EXISTS idx_users_demo
ON users (auth_provider)
WHERE auth_provider = 'demo';
