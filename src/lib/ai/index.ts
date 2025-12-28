// ===========================================
// AI Module Exports
// ===========================================

// OpenRouter client and prompts
export {
  parseSearchQuery,
  generateSearchableContext,
  generateEmbedding,
  SEARCH_SYSTEM_PROMPT,
  BIO_GENERATION_PROMPT,
} from './openrouter';
export type { ParsedSearchQuery } from './openrouter';

// Search pipeline
export { searchUsers, quickSearch, filterUsers } from './search';

// Profile AI pipeline
export {
  generateProfileEmbedding,
  regenerateProfileEmbedding,
  completeOnboarding,
} from './profile';
