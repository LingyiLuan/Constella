-- ===========================================
-- Migration: Update Embedding Dimensions
-- ===========================================
-- OpenAI text-embedding-3-small produces 1536 dimensions
-- (Previously was 768 for Gemini embeddings)

-- -------------------------------------------
-- 1. Drop the existing index (required before altering column)
-- -------------------------------------------
DROP INDEX IF EXISTS idx_users_embedding;

-- -------------------------------------------
-- 2. Alter the bio_embedding column dimension
-- -------------------------------------------
ALTER TABLE users
ALTER COLUMN bio_embedding TYPE VECTOR(1536);

-- -------------------------------------------
-- 3. Recreate the index with new dimensions
-- -------------------------------------------
CREATE INDEX idx_users_embedding ON users
  USING ivfflat (bio_embedding vector_cosine_ops) WITH (lists = 100);

-- -------------------------------------------
-- 4. Update the search function to use new dimensions
-- -------------------------------------------
DROP FUNCTION IF EXISTS search_users;

CREATE OR REPLACE FUNCTION search_users(
  query_embedding VECTOR(1536),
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
