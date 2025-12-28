# Constella Development Plan

> **Last Updated:** 2024-12-27
> **Status:** Backend Complete - Ready for Frontend Integration
> **Frontend:** Pending from teammate (Gemini-built 3D globe + UI)
> **Backend:** ✅ Complete

---

## Build Status

### ✅ Completed

| Component | Files | Description |
|-----------|-------|-------------|
| **Project Setup** | `package.json`, `vite.config.ts`, `tsconfig.json` | React + Vite + TypeScript + Tailwind |
| **Database Schema** | `supabase/migrations/001_initial_schema.sql` | Complete SQL with pgvector, RLS policies |
| **TypeScript Types** | `src/types/*.ts` | All interfaces for Users, Artifacts, Echoes, Links |
| **Supabase Client** | `src/lib/supabase/*.ts` | Client, Auth, CRUD operations, Realtime |
| **AI Integration** | `src/lib/ai/*.ts` | Gemini prompts, embeddings, search pipeline |
| **Edge Functions** | `supabase/functions/*.ts` | Search + Embedding generation |
| **React Hooks** | `src/hooks/*.ts` | useAuth, useUsers, useSearch, useEchoes, useLinks |
| **State Store** | `src/stores/globeStore.ts` | Zustand store for globe UI state |
| **Utilities** | `src/lib/utils/*.ts` | Location fuzzing, constants, color mappings |
| **Basic Pages** | `src/pages/*.tsx` | HomePage, OnboardingPage, AuthCallback |
| **Styles** | `src/index.css`, `tailwind.config.js` | Glass effects, animations, color palette |

### 🔄 Pending (From Teammate)

- 3D Globe component (Three.js / React Three Fiber)
- HoloCard UI component
- Search results panel
- Node hover/click interactions
- Cursor effects

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack Decisions](#2-tech-stack-decisions)
3. [Database Design](#3-database-design)
4. [API Design](#4-api-design)
5. [AI/LLM Integration](#5-aillm-integration)
6. [Authentication Flow](#6-authentication-flow)
7. [Realtime Features](#7-realtime-features)
8. [File Structure](#8-file-structure)
9. [Implementation Phases](#9-implementation-phases)
10. [Environment Variables](#10-environment-variables)
11. [Integration Plan](#11-integration-plan-with-frontend)

---

## 1. Project Overview

### What is Constella?

A 3D interactive globe showing women developers worldwide as glowing nodes. Users can:
- See other women developers on the map (privacy-protected fuzzy locations)
- Search using natural language ("find a mentor in AI")
- Send silent "Echoes" (anonymous acknowledgment)
- Connect via "Symbiotic Links" (mutual connection requests)
- Showcase their "Artifact" (signature project)

### Core Principles

- **Privacy First**: No exact locations, no real names required
- **Low Pressure**: No feeds, no likes, no follower counts
- **Show Code, Not Corp**: Identity through projects, not job titles

---

## 2. Tech Stack Decisions

### Backend & Database

| Component | Choice | Reason |
|-----------|--------|--------|
| **Database** | Supabase (PostgreSQL) | Free tier, realtime built-in, easy auth |
| **Vector Search** | pgvector (Supabase extension) | No separate vector DB needed |
| **Auth** | Supabase Auth | GitHub & LinkedIn OAuth out of box |
| **Realtime** | Supabase Realtime | For Echo notifications |
| **Edge Functions** | Supabase Edge Functions (Deno) | For LLM API calls |

### AI/LLM Services

| Component | Choice | Reason |
|-----------|--------|--------|
| **Query Understanding** | Google Gemini 2.0 Flash | Fast, good structured output |
| **Embeddings** | Google text-embedding-004 | 768 dims, free tier available |

### Frontend (From Teammate)

| Component | Expected |
|-----------|----------|
| **Framework** | React + Vite (to confirm) |
| **3D Engine** | Three.js or React Three Fiber |
| **Styling** | Tailwind CSS or CSS Modules |

---

## 3. Database Design

### 3.1 Enable Extensions

```sql
-- Run these in Supabase SQL Editor first
CREATE EXTENSION IF NOT EXISTS vector;        -- For pgvector
CREATE EXTENSION IF NOT EXISTS postgis;       -- For geography type (optional)
```

### 3.2 Table: `users`

The core user table with all profile information.

```sql
CREATE TABLE users (
  -- Primary Identity
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- Auth (from Supabase Auth)
  auth_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  auth_provider TEXT NOT NULL CHECK (auth_provider IN ('github', 'linkedin')),
  email TEXT, -- Private, for notifications only

  -- Public Profile
  call_sign TEXT NOT NULL,                    -- Display name, e.g., "Dev_Luna"
  class TEXT NOT NULL CHECK (class IN (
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
  )),
  tech_stack TEXT[] NOT NULL DEFAULT '{}',    -- e.g., ['Python', 'Go', 'AWS']
  signal_status TEXT NOT NULL DEFAULT 'OPEN_PROTOCOL' CHECK (signal_status IN (
    'OPEN_PROTOCOL',  -- Open to connect
    'BETA_MODE',      -- Learning/transitioning
    'UPLINK'          -- Willing to mentor
  )),

  -- Location (Privacy Protected)
  location_city TEXT NOT NULL,                -- "San Francisco"
  location_country TEXT NOT NULL,             -- "United States"
  location_timezone TEXT,                     -- "America/Los_Angeles"
  location_lat FLOAT NOT NULL,                -- Fuzzy latitude (city center + random offset)
  location_lng FLOAT NOT NULL,                -- Fuzzy longitude

  -- AI Search
  searchable_context TEXT,                    -- Free text for semantic search
  bio_embedding VECTOR(768),                  -- Gemini embedding

  -- Activity
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  is_visible BOOLEAN DEFAULT TRUE             -- Can hide from map
);

-- Indexes
CREATE INDEX idx_users_embedding ON users
  USING ivfflat (bio_embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_users_location ON users (location_country, location_city);
CREATE INDEX idx_users_class ON users (class);
CREATE INDEX idx_users_signal ON users (signal_status);
CREATE INDEX idx_users_visible ON users (is_visible) WHERE is_visible = TRUE;

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### 3.3 Table: `artifacts`

User's signature project showcase.

```sql
CREATE TABLE artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- Owner
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Project Details
  project_name TEXT NOT NULL,                 -- "LabZero"
  status TEXT NOT NULL CHECK (status IN ('LIVE', 'BUILDING', 'CONCEPT')),
  one_liner TEXT NOT NULL,                    -- Max 100 chars description
  tech_tags TEXT[] NOT NULL DEFAULT '{}',     -- ['Next.js', 'Supabase']

  -- Links (optional)
  source_url TEXT,                            -- GitHub repo
  live_url TEXT,                              -- Deployed app

  -- Visual (optional)
  snapshot_url TEXT                           -- Project screenshot/logo
);

CREATE TRIGGER artifacts_updated_at
  BEFORE UPDATE ON artifacts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### 3.4 Table: `echoes`

Anonymous acknowledgments between users.

```sql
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

-- Indexes
CREATE INDEX idx_echoes_receiver ON echoes (receiver_id, created_at DESC);
CREATE INDEX idx_echoes_sender ON echoes (sender_id, created_at DESC);

-- Rate limiting: max 1 echo per sender-receiver pair per 24 hours
CREATE UNIQUE INDEX idx_echoes_daily_limit ON echoes (
  sender_id,
  receiver_id,
  (created_at::DATE)
);
```

### 3.5 Table: `symbiotic_links`

Connection requests and established connections.

```sql
CREATE TABLE symbiotic_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- Participants
  requester_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Status
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN (
    'PENDING',
    'ACCEPTED',
    'DECLINED'
  )),

  -- Optional message with request
  message TEXT,

  -- Prevent duplicates and self-links
  CONSTRAINT no_self_link CHECK (requester_id != target_id)
);

-- Indexes
CREATE UNIQUE INDEX idx_links_unique_pair ON symbiotic_links (
  LEAST(requester_id, target_id),
  GREATEST(requester_id, target_id)
);
CREATE INDEX idx_links_target_pending ON symbiotic_links (target_id)
  WHERE status = 'PENDING';

CREATE TRIGGER symbiotic_links_updated_at
  BEFORE UPDATE ON symbiotic_links
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### 3.6 Row Level Security (RLS)

```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE echoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE symbiotic_links ENABLE ROW LEVEL SECURITY;

-- Users: Anyone can read visible users, only owner can update
CREATE POLICY "Users are viewable by everyone" ON users
  FOR SELECT USING (is_visible = TRUE);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = auth_id);

CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = auth_id);

-- Artifacts: Anyone can read, only owner can modify
CREATE POLICY "Artifacts are viewable by everyone" ON artifacts
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can manage own artifact" ON artifacts
  FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

-- Echoes: Receiver can read, sender can insert
CREATE POLICY "Users can see received echoes" ON echoes
  FOR SELECT USING (receiver_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "Users can send echoes" ON echoes
  FOR INSERT WITH CHECK (sender_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

-- Symbiotic Links: Participants can read, requester can insert
CREATE POLICY "Users can see own links" ON symbiotic_links
  FOR SELECT USING (
    requester_id IN (SELECT id FROM users WHERE auth_id = auth.uid()) OR
    target_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
  );

CREATE POLICY "Users can create link requests" ON symbiotic_links
  FOR INSERT WITH CHECK (requester_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "Target can update link status" ON symbiotic_links
  FOR UPDATE USING (target_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
```

---

## 4. API Design

### 4.1 API Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/users` | Get all visible users (for globe) |
| `GET` | `/api/users/:id` | Get single user profile |
| `POST` | `/api/users` | Create user profile (after auth) |
| `PATCH` | `/api/users/:id` | Update own profile |
| `GET` | `/api/users/:id/artifact` | Get user's artifact |
| `POST` | `/api/artifacts` | Create/update own artifact |
| `POST` | `/api/search` | AI-powered semantic search |
| `POST` | `/api/echoes` | Send an echo |
| `GET` | `/api/echoes/received` | Get received echoes |
| `POST` | `/api/links` | Request a symbiotic link |
| `PATCH` | `/api/links/:id` | Accept/decline link |
| `GET` | `/api/links` | Get own links |

### 4.2 Data Shapes

#### User (Public Response)

```typescript
interface UserPublic {
  id: string;
  call_sign: string;
  class: UserClass;
  tech_stack: string[];
  signal_status: SignalStatus;
  location_city: string;
  location_country: string;
  location_lat: number;
  location_lng: number;
  last_active_at: string;
  artifact?: Artifact;
}

type UserClass =
  | 'Backend Architect'
  | 'Frontend Engineer'
  | 'AI Researcher'
  | 'Data Scientist'
  | 'DevOps Engineer'
  | 'Mobile Developer'
  | 'Indie Hacker'
  | 'Product Designer'
  | 'Engineering Manager'
  | 'Student';

type SignalStatus = 'OPEN_PROTOCOL' | 'BETA_MODE' | 'UPLINK';
```

#### Artifact

```typescript
interface Artifact {
  id: string;
  project_name: string;
  status: 'LIVE' | 'BUILDING' | 'CONCEPT';
  one_liner: string;
  tech_tags: string[];
  source_url?: string;
  live_url?: string;
  snapshot_url?: string;
}
```

#### Search Request/Response

```typescript
interface SearchRequest {
  query: string;  // Natural language query
}

interface SearchResponse {
  users: UserPublic[];
  parsed_query: {
    intent: string;
    filters: {
      class?: string[];
      signal?: string[];
      location?: string;
    };
    semantic_query: string;
  };
}
```

#### Echo

```typescript
interface Echo {
  id: string;
  sender_city: string;  // Only city, not who
  created_at: string;
}

interface SendEchoRequest {
  receiver_id: string;
}
```

#### Symbiotic Link

```typescript
interface SymbioticLink {
  id: string;
  requester: UserPublic;
  target: UserPublic;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  message?: string;
  created_at: string;
}

interface LinkRequest {
  target_id: string;
  message?: string;
}
```

---

## 5. AI/LLM Integration

### 5.1 Query Understanding (Gemini)

**Purpose:** Parse natural language search into structured filters + semantic query.

**Input:**
```
"I want to find a senior backend engineer who can mentor me on system design"
```

**System Prompt:**
```
You are a search query parser for Constella, a community of women developers.

Parse the user's search query and extract:
1. filters: Exact match criteria (class, signal_status, location)
2. semantic_query: The core intent rewritten for embedding search

Available classes: Backend Architect, Frontend Engineer, AI Researcher, Data Scientist, DevOps Engineer, Mobile Developer, Indie Hacker, Product Designer, Engineering Manager, Student

Available signals:
- OPEN_PROTOCOL: Open to connect/chat
- BETA_MODE: Learning/transitioning, needs advice
- UPLINK: Senior, willing to mentor

Respond in JSON only.
```

**Output:**
```json
{
  "intent": "find_mentor",
  "filters": {
    "class": ["Backend Architect"],
    "signal_status": ["UPLINK"]
  },
  "semantic_query": "experienced backend engineer system design mentorship distributed systems"
}
```

### 5.2 Embedding Generation

**API:** Google `text-embedding-004`
**Dimensions:** 768
**Use Cases:**
1. Index user's `searchable_context` when profile is created/updated
2. Embed search `semantic_query` for similarity search

### 5.3 Search Pipeline (Supabase Edge Function)

```typescript
// /supabase/functions/search/index.ts

import { GoogleGenerativeAI } from '@google/generative-ai';
import { createClient } from '@supabase/supabase-js';

const genAI = new GoogleGenerativeAI(Deno.env.get('GEMINI_API_KEY')!);
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

Deno.serve(async (req) => {
  const { query } = await req.json();

  // Step 1: Parse query with Gemini
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const parseResult = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: query }] }],
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: { responseMimeType: 'application/json' }
  });

  const parsed = JSON.parse(parseResult.response.text());

  // Step 2: Generate embedding for semantic query
  const embeddingModel = genAI.getGenerativeModel({ model: 'text-embedding-004' });
  const embeddingResult = await embeddingModel.embedContent(parsed.semantic_query);
  const embedding = embeddingResult.embedding.values;

  // Step 3: Query database with filters + vector similarity
  const { data: users } = await supabase.rpc('search_users', {
    query_embedding: embedding,
    filter_class: parsed.filters.class || null,
    filter_signal: parsed.filters.signal_status || null,
    filter_location: parsed.filters.location || null,
    match_limit: 20
  });

  return new Response(JSON.stringify({
    users,
    parsed_query: parsed
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
});
```

### 5.4 Database Search Function

```sql
CREATE OR REPLACE FUNCTION search_users(
  query_embedding VECTOR(768),
  filter_class TEXT[] DEFAULT NULL,
  filter_signal TEXT[] DEFAULT NULL,
  filter_location TEXT DEFAULT NULL,
  match_limit INT DEFAULT 20
)
RETURNS TABLE (
  id UUID,
  call_sign TEXT,
  class TEXT,
  tech_stack TEXT[],
  signal_status TEXT,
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
```

---

## 6. Authentication Flow

### 6.1 Supported Providers

- **GitHub OAuth** - Primary (verifies developer identity)
- **LinkedIn OAuth** - Secondary (professional identity)

### 6.2 Auth Flow

```
1. User clicks "Sign in with GitHub"
         │
         ▼
2. Supabase Auth handles OAuth redirect
         │
         ▼
3. User returns with session token
         │
         ▼
4. Check if user exists in `users` table
         │
         ├── YES → Load profile, go to globe
         │
         └── NO → Show onboarding flow
                    │
                    ▼
               5. Collect: call_sign, class, tech_stack,
                          signal, location, artifact (optional)
                    │
                    ▼
               6. Generate embedding from profile
                    │
                    ▼
               7. Insert into `users` table
                    │
                    ▼
               8. Redirect to globe with new node highlighted
```

### 6.3 Supabase Auth Config

```javascript
// supabase client config
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Sign in with GitHub
const signInWithGitHub = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`
    }
  });
};
```

---

## 7. Realtime Features

### 7.1 Echo Notifications

When user receives an echo, their node should pulse and they get a notification.

```typescript
// Subscribe to echoes for current user
const subscribeToEchoes = (userId: string, onEcho: (echo: Echo) => void) => {
  return supabase
    .channel('echoes')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'echoes',
        filter: `receiver_id=eq.${userId}`
      },
      (payload) => {
        onEcho(payload.new as Echo);
      }
    )
    .subscribe();
};
```

### 7.2 Link Request Notifications

```typescript
// Subscribe to link requests for current user
const subscribeToLinks = (userId: string, onLink: (link: SymbioticLink) => void) => {
  return supabase
    .channel('links')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'symbiotic_links',
        filter: `target_id=eq.${userId}`
      },
      (payload) => {
        onLink(payload.new as SymbioticLink);
      }
    )
    .subscribe();
};
```

### 7.3 Live User Activity (Optional)

Update node brightness based on recent activity.

```typescript
// Presence channel for live users
const presenceChannel = supabase.channel('online-users');

presenceChannel
  .on('presence', { event: 'sync' }, () => {
    const state = presenceChannel.presenceState();
    // Update globe nodes based on who's online
  })
  .subscribe(async (status) => {
    if (status === 'SUBSCRIBED') {
      await presenceChannel.track({ user_id: currentUserId });
    }
  });
```

---

## 8. File Structure

```
constella/
├── README.md
├── DEVELOPMENT_PLAN.md          # This file
├── package.json
├── .env.local                   # Local environment variables
├── .env.example                 # Template for env vars
│
├── src/
│   ├── app/                     # Next.js app router (if using Next.js)
│   │   ├── layout.tsx
│   │   ├── page.tsx             # Main globe page
│   │   ├── auth/
│   │   │   └── callback/
│   │   │       └── route.ts     # OAuth callback handler
│   │   └── api/                 # API routes (if not using Supabase functions)
│   │
│   ├── components/              # FROM GEMINI - UI components
│   │   ├── globe/               # 3D globe components
│   │   ├── ui/                  # Glass cards, buttons, etc.
│   │   └── search/              # Search bar, results panel
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts        # Supabase client init
│   │   │   ├── auth.ts          # Auth helpers
│   │   │   ├── users.ts         # User CRUD operations
│   │   │   ├── artifacts.ts     # Artifact operations
│   │   │   ├── echoes.ts        # Echo operations
│   │   │   ├── links.ts         # Link operations
│   │   │   └── realtime.ts      # Realtime subscriptions
│   │   │
│   │   ├── ai/
│   │   │   ├── gemini.ts        # Gemini client
│   │   │   ├── search.ts        # Search pipeline
│   │   │   └── embedding.ts     # Embedding generation
│   │   │
│   │   └── utils/
│   │       ├── location.ts      # Location fuzzing logic
│   │       └── constants.ts     # Tech stacks, classes, etc.
│   │
│   ├── hooks/
│   │   ├── useAuth.ts           # Auth state hook
│   │   ├── useUsers.ts          # Users data hook
│   │   ├── useSearch.ts         # Search hook
│   │   ├── useEchoes.ts         # Echoes hook
│   │   └── useLinks.ts          # Links hook
│   │
│   ├── stores/                  # Zustand stores (if needed)
│   │   └── globeStore.ts        # Globe state (selected node, camera, etc.)
│   │
│   └── types/
│       └── index.ts             # TypeScript types
│
├── supabase/
│   ├── migrations/              # Database migrations
│   │   └── 001_initial_schema.sql
│   │
│   └── functions/               # Edge functions
│       ├── search/
│       │   └── index.ts         # AI search endpoint
│       └── generate-embedding/
│           └── index.ts         # Embedding generation
│
└── public/
    └── textures/                # Globe textures (if needed)
```

---

## 9. Implementation Phases

### Phase 1: Foundation (Day 1 Morning)

**Goal:** Database + Auth working

- [ ] Set up Supabase project
- [ ] Enable pgvector extension
- [ ] Run database migrations (create all tables)
- [ ] Configure GitHub OAuth in Supabase
- [ ] Configure LinkedIn OAuth in Supabase
- [ ] Set up RLS policies
- [ ] Test auth flow with a simple page

**Deliverable:** Can sign in with GitHub, user record created

### Phase 2: Core API (Day 1 Afternoon)

**Goal:** All CRUD operations working

- [ ] Implement user CRUD (`lib/supabase/users.ts`)
- [ ] Implement artifact CRUD (`lib/supabase/artifacts.ts`)
- [ ] Implement echo operations (`lib/supabase/echoes.ts`)
- [ ] Implement link operations (`lib/supabase/links.ts`)
- [ ] Add location fuzzing logic (`lib/utils/location.ts`)
- [ ] Test all operations via Supabase dashboard

**Deliverable:** Can create users, artifacts, send echoes, request links

### Phase 3: AI Search (Day 1 Evening)

**Goal:** Semantic search working

- [ ] Set up Gemini API client
- [ ] Create query parsing prompt
- [ ] Implement embedding generation
- [ ] Create `search_users` database function
- [ ] Deploy search Edge Function
- [ ] Test end-to-end search

**Deliverable:** Can type natural language, get matching users

### Phase 4: Realtime (Day 2 Morning)

**Goal:** Live updates working

- [ ] Implement echo subscription
- [ ] Implement link request subscription
- [ ] Test realtime with two browser windows
- [ ] Add presence tracking (optional)

**Deliverable:** Echoes and links update in realtime

### Phase 5: Frontend Integration (Day 2)

**Goal:** Connect everything to Gemini-built UI

- [ ] Receive frontend code from teammate
- [ ] Review and understand structure
- [ ] Connect Supabase client
- [ ] Wire auth flow
- [ ] Connect users data to globe nodes
- [ ] Connect search to UI
- [ ] Connect echo/link actions
- [ ] Test full flow

**Deliverable:** Fully working app

### Phase 6: Polish (Day 2 Evening)

**Goal:** Demo-ready

- [ ] Add loading states
- [ ] Add error handling
- [ ] Add animations for echo/link feedback
- [ ] Performance optimization
- [ ] Deploy to Vercel/Netlify
- [ ] Final testing

**Deliverable:** Production-ready demo

---

## 10. Environment Variables

Create `.env.local` with:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...  # Server-side only

# Gemini AI
GEMINI_API_KEY=AIza...

# OAuth (configured in Supabase dashboard)
# GitHub and LinkedIn credentials are set in Supabase, not here

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

For Supabase Edge Functions, set secrets via CLI:

```bash
supabase secrets set GEMINI_API_KEY=AIza...
```

---

## 11. Integration Plan with Frontend

### When We Receive Frontend Code

1. **First Pass: Understanding**
   - Read through file structure
   - Identify main entry point
   - Find globe component
   - Find UI components
   - Understand state management approach

2. **Second Pass: Connection Points**
   - Where to initialize Supabase client
   - Where to inject user data into globe
   - Where to trigger search
   - Where to show notifications

3. **Third Pass: Implementation**
   - Add auth provider wrapper
   - Replace mock data with real Supabase calls
   - Connect search bar to AI search
   - Wire up echo/link buttons
   - Add realtime subscriptions

### Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                       FRONTEND                               │
│  (From Gemini - 3D Globe + UI Components)                   │
│                                                              │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐            │
│  │  Globe   │ ←── │  Store   │ ←── │  Hooks   │            │
│  │Component │     │ (State)  │     │          │            │
│  └──────────┘     └──────────┘     └──────────┘            │
│                                          │                  │
└──────────────────────────────────────────│──────────────────┘
                                           │
                                           ▼
┌─────────────────────────────────────────────────────────────┐
│                        BACKEND                               │
│  (What we build)                                            │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Supabase   │  │   Gemini     │  │   Realtime   │      │
│  │   Client     │  │   AI/Search  │  │   Subscriptions│   │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│           │                │                 │              │
└───────────│────────────────│─────────────────│──────────────┘
            │                │                 │
            ▼                ▼                 ▼
┌─────────────────────────────────────────────────────────────┐
│                      SUPABASE                                │
│  PostgreSQL + pgvector + Auth + Realtime                    │
└─────────────────────────────────────────────────────────────┘
```

---

## Notes & Decisions Log

| Date | Decision | Reason |
|------|----------|--------|
| 2024-12-27 | Use Supabase over Firebase | Better PostgreSQL, pgvector support |
| 2024-12-27 | Use Gemini over OpenAI | Free tier, good for hackathon |
| 2024-12-27 | 768-dim embeddings | Gemini text-embedding-004 default |
| 2024-12-27 | No real names required | Privacy-first design |
| 2024-12-27 | One artifact per user | Keep it simple for MVP |

---

## Questions to Resolve

- [ ] What frontend framework did teammate use? (React/Vue/etc.)
- [ ] What 3D library? (Three.js/React Three Fiber/etc.)
- [ ] How to run the frontend project?
- [ ] Any specific deployment preference?

---

*This document will be updated as we progress.*
