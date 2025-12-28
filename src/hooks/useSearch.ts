// ===========================================
// Search Hook
// ===========================================

import { useState, useCallback } from 'react';
import { searchUsers, filterUsers } from '@/lib/ai';
import type { UserPublic, SearchResult, UserClass, SignalStatus } from '@/types';
import type { ParsedSearchQuery } from '@/lib/ai/gemini';

interface SearchState {
  results: UserPublic[];
  parsedQuery: ParsedSearchQuery | null;
  isSearching: boolean;
  error: string | null;
  hasSearched: boolean;
}

export function useSearch() {
  const [state, setState] = useState<SearchState>({
    results: [],
    parsedQuery: null,
    isSearching: false,
    error: null,
    hasSearched: false,
  });

  // AI-powered natural language search
  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      setState({
        results: [],
        parsedQuery: null,
        isSearching: false,
        error: null,
        hasSearched: false,
      });
      return;
    }

    setState((prev) => ({ ...prev, isSearching: true, error: null }));

    try {
      const result: SearchResult = await searchUsers(query);
      setState({
        results: result.users,
        parsedQuery: result.parsed_query,
        isSearching: false,
        error: null,
        hasSearched: true,
      });
    } catch (error) {
      console.error('Search error:', error);
      setState((prev) => ({
        ...prev,
        isSearching: false,
        error: 'Search failed. Please try again.',
        hasSearched: true,
      }));
    }
  }, []);

  // Filter-based search (no AI, faster)
  const filter = useCallback(
    async (filters: {
      class?: UserClass[];
      signal_status?: SignalStatus[];
      location_country?: string;
      location_city?: string;
      tech_stack?: string[];
    }) => {
      setState((prev) => ({ ...prev, isSearching: true, error: null }));

      try {
        const users = await filterUsers(filters);
        setState({
          results: users,
          parsedQuery: null,
          isSearching: false,
          error: null,
          hasSearched: true,
        });
      } catch (error) {
        console.error('Filter error:', error);
        setState((prev) => ({
          ...prev,
          isSearching: false,
          error: 'Filter failed. Please try again.',
          hasSearched: true,
        }));
      }
    },
    []
  );

  // Clear search results
  const clearSearch = useCallback(() => {
    setState({
      results: [],
      parsedQuery: null,
      isSearching: false,
      error: null,
      hasSearched: false,
    });
  }, []);

  return {
    ...state,
    search,
    filter,
    clearSearch,
  };
}
