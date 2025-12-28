// ===========================================
// AI Search Hook
// ===========================================

import { useState, useCallback } from 'react';
import { searchUsers, quickSearch } from '@/lib/ai/search';
import type { UserPublic, ParsedSearchQuery } from '@/types';

interface AISearchState {
  isSearching: boolean;
  results: UserPublic[];
  parsedQuery: ParsedSearchQuery | null;
  error: string | null;
  hasSearched: boolean;
}

interface AISearchReturn extends AISearchState {
  search: (query: string) => Promise<void>;
  clearResults: () => void;
}

export function useAISearch(): AISearchReturn {
  const [state, setState] = useState<AISearchState>({
    isSearching: false,
    results: [],
    parsedQuery: null,
    error: null,
    hasSearched: false,
  });

  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter a search query' }));
      return;
    }

    setState(prev => ({
      ...prev,
      isSearching: true,
      error: null,
    }));

    try {
      const result = await searchUsers(query);

      setState({
        isSearching: false,
        results: result.users,
        parsedQuery: result.parsed_query,
        error: null,
        hasSearched: true,
      });
    } catch (error) {
      console.error('AI search error:', error);
      setState(prev => ({
        ...prev,
        isSearching: false,
        error: error instanceof Error ? error.message : 'Search failed',
      }));
    }
  }, []);

  const clearResults = useCallback(() => {
    setState({
      isSearching: false,
      results: [],
      parsedQuery: null,
      error: null,
      hasSearched: false,
    });
  }, []);

  return {
    ...state,
    search,
    clearResults,
  };
}

// -------------------------------------------
// Quick Search Hook (simpler, no LLM parsing)
// -------------------------------------------

interface QuickSearchState {
  isSearching: boolean;
  results: UserPublic[];
  error: string | null;
}

export function useQuickSearch() {
  const [state, setState] = useState<QuickSearchState>({
    isSearching: false,
    results: [],
    error: null,
  });

  const search = useCallback(async (query: string, limit = 10) => {
    if (!query.trim()) return;

    setState({ isSearching: true, results: [], error: null });

    try {
      const results = await quickSearch(query, limit);
      setState({ isSearching: false, results, error: null });
    } catch (error) {
      console.error('Quick search error:', error);
      setState({
        isSearching: false,
        results: [],
        error: error instanceof Error ? error.message : 'Search failed',
      });
    }
  }, []);

  const clearResults = useCallback(() => {
    setState({ isSearching: false, results: [], error: null });
  }, []);

  return {
    ...state,
    search,
    clearResults,
  };
}
