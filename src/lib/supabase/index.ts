// ===========================================
// Supabase Module Exports
// ===========================================

// Client
export { supabase } from './client';

// Auth
export {
  signInWithGitHub,
  signInWithLinkedIn,
  signInWithProvider,
  signOut,
  getSession,
  getUser,
  onAuthStateChange,
  checkUserProfile,
} from './auth';

// Users
export {
  getAllVisibleUsers,
  getUserById,
  getCurrentUserProfile,
  createUserProfile,
  updateUserProfile,
  updateLastActive,
  toggleVisibility,
} from './users';

// Artifacts
export {
  getArtifactByUserId,
  getCurrentUserArtifact,
  createArtifact,
  updateArtifact,
  deleteArtifact,
  upsertArtifact,
} from './artifacts';

// Echoes
export {
  sendEcho,
  getReceivedEchoes,
  getSentEchoes,
  hasEchoedToday,
  getReceivedEchoCount,
} from './echoes';

// Links
export {
  createLinkRequest,
  updateLinkStatus,
  getPendingLinkRequests,
  getSentLinkRequests,
  getAcceptedConnections,
  getLinkBetweenUsers,
  getAllLinksForUser,
} from './links';

// Realtime
export {
  subscribeToEchoes,
  subscribeToLinkRequests,
  subscribeToLinkUpdates,
  subscribeToPresence,
  unsubscribe,
  unsubscribeAll,
} from './realtime';
