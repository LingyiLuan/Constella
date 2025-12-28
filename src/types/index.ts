// ===========================================
// Constella Type Definitions
// ===========================================

// -------------------------------------------
// Enums
// -------------------------------------------

export type UserClass =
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

export type SignalStatus = 'OPEN_PROTOCOL' | 'BETA_MODE' | 'UPLINK';

export type ArtifactStatus = 'LIVE' | 'BUILDING' | 'CONCEPT';

export type LinkStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED';

export type AuthProvider = 'github' | 'linkedin';

// -------------------------------------------
// User Types
// -------------------------------------------

export interface User {
  id: string;
  created_at: string;
  updated_at: string;
  auth_id: string;
  auth_provider: AuthProvider;
  email?: string;
  call_sign: string;
  class: UserClass;
  tech_stack: string[];
  signal_status: SignalStatus;
  location_city: string;
  location_country: string;
  location_timezone?: string;
  location_lat: number;
  location_lng: number;
  searchable_context?: string;
  last_active_at: string;
  is_visible: boolean;
}

// Public user data (for display on globe)
export interface UserPublic {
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
  has_artifact?: boolean;
  artifact?: Artifact;
}

// For creating a new user profile
export interface CreateUserInput {
  call_sign: string;
  class: UserClass;
  tech_stack: string[];
  signal_status: SignalStatus;
  location_city: string;
  location_country: string;
  location_timezone?: string;
  searchable_context?: string;
}

// For updating user profile
export interface UpdateUserInput {
  call_sign?: string;
  class?: UserClass;
  tech_stack?: string[];
  signal_status?: SignalStatus;
  location_city?: string;
  location_country?: string;
  location_timezone?: string;
  searchable_context?: string;
  is_visible?: boolean;
}

// -------------------------------------------
// Artifact Types
// -------------------------------------------

export interface Artifact {
  id: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  project_name: string;
  status: ArtifactStatus;
  one_liner: string;
  tech_tags: string[];
  source_url?: string;
  live_url?: string;
  snapshot_url?: string;
}

export interface CreateArtifactInput {
  project_name: string;
  status: ArtifactStatus;
  one_liner: string;
  tech_tags: string[];
  source_url?: string;
  live_url?: string;
  snapshot_url?: string;
}

export interface UpdateArtifactInput {
  project_name?: string;
  status?: ArtifactStatus;
  one_liner?: string;
  tech_tags?: string[];
  source_url?: string;
  live_url?: string;
  snapshot_url?: string;
}

// -------------------------------------------
// Echo Types
// -------------------------------------------

export interface Echo {
  id: string;
  created_at: string;
  sender_id: string;
  receiver_id: string;
  sender_city: string;
}

// What the receiver sees (anonymous)
export interface EchoNotification {
  id: string;
  sender_city: string;
  created_at: string;
}

export interface SendEchoInput {
  receiver_id: string;
}

// -------------------------------------------
// Symbiotic Link Types
// -------------------------------------------

export interface SymbioticLink {
  id: string;
  created_at: string;
  updated_at: string;
  requester_id: string;
  target_id: string;
  status: LinkStatus;
  message?: string;
}

// With full user details
export interface SymbioticLinkWithUsers extends SymbioticLink {
  requester: UserPublic;
  target: UserPublic;
}

export interface CreateLinkInput {
  target_id: string;
  message?: string;
}

export interface UpdateLinkInput {
  status: 'ACCEPTED' | 'DECLINED';
}

// -------------------------------------------
// Search Types
// -------------------------------------------

export interface SearchQuery {
  query: string;
}

export interface ParsedSearchQuery {
  intent: string;
  filters: {
    class?: UserClass[];
    signal_status?: SignalStatus[];
    location?: string;
  };
  semantic_query: string;
}

export interface SearchResult {
  users: UserPublic[];
  parsed_query: ParsedSearchQuery;
}

// -------------------------------------------
// Globe Node Types (for 3D rendering)
// -------------------------------------------

export interface GlobeNode {
  id: string;
  lat: number;
  lng: number;
  color: string;
  size: number;
  call_sign: string;
  class: UserClass;
  signal_status: SignalStatus;
  is_active: boolean;
}

// -------------------------------------------
// Auth Types
// -------------------------------------------

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

// -------------------------------------------
// Realtime Event Types
// -------------------------------------------

export interface RealtimeEchoEvent {
  type: 'echo_received';
  payload: EchoNotification;
}

export interface RealtimeLinkEvent {
  type: 'link_request' | 'link_accepted' | 'link_declined';
  payload: SymbioticLinkWithUsers;
}

// -------------------------------------------
// API Response Types
// -------------------------------------------

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
}

// -------------------------------------------
// Beacon Types (Stardust Beacon / 星尘信标)
// -------------------------------------------

export type BeaconType = 'OFFER' | 'REQUEST' | 'RESOURCE' | 'PROJECT';

export type BeaconDuration = 'dynamic' | 'static';

export interface Beacon {
  id: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  type: BeaconType;
  duration: BeaconDuration;
  title: string;
  content: string;
  tags: string[];
  expires_at?: string; // Only for dynamic beacons
  echo_count: number;
  is_active: boolean;
  // Location inherited from user
  location_city: string;
  location_country: string;
  location_lat: number;
  location_lng: number;
}

// Public beacon data (for display on globe)
export interface BeaconPublic {
  id: string;
  user_id: string;
  user_call_sign: string;
  type: BeaconType;
  duration: BeaconDuration;
  title: string;
  content: string;
  tags: string[];
  expires_at?: string;
  echo_count: number;
  location_city: string;
  location_country: string;
  location_lat: number;
  location_lng: number;
  created_at: string;
}

export interface CreateBeaconInput {
  type: BeaconType;
  duration: BeaconDuration;
  title: string;
  content: string;
  tags: string[];
  expires_hours?: number; // For dynamic beacons
}

export interface BeaconEcho {
  id: string;
  created_at: string;
  beacon_id: string;
  sender_id: string;
  sender_city: string;
  message?: string;
}

// What the beacon owner sees
export interface BeaconEchoNotification {
  id: string;
  beacon_id: string;
  beacon_title: string;
  sender_city: string;
  message?: string;
  created_at: string;
}
