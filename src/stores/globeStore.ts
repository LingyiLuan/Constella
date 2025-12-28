// ===========================================
// Globe State Store (Zustand)
// ===========================================

import { create } from 'zustand';
import type { UserPublic } from '@/types';

interface GlobeState {
  // View state
  selectedUserId: string | null;
  hoveredUserId: string | null;
  highlightedUserIds: string[];

  // Camera state
  cameraPosition: { lat: number; lng: number; altitude: number };
  isAnimating: boolean;

  // Search state
  searchQuery: string;
  searchResults: UserPublic[];
  isSearching: boolean;

  // UI state
  isPanelOpen: boolean;
  isSearchResultsOpen: boolean;

  // Echo animation
  echoingNodeId: string | null;
  rippleNodeId: string | null;

  // Actions
  setSelectedUser: (userId: string | null) => void;
  setHoveredUser: (userId: string | null) => void;
  setHighlightedUsers: (userIds: string[]) => void;
  clearHighlights: () => void;

  setCameraPosition: (position: { lat: number; lng: number; altitude?: number }) => void;
  flyToUser: (user: UserPublic) => void;
  resetCamera: () => void;

  setSearchQuery: (query: string) => void;
  setSearchResults: (results: UserPublic[]) => void;
  setIsSearching: (isSearching: boolean) => void;
  clearSearch: () => void;

  openPanel: () => void;
  closePanel: () => void;
  togglePanel: () => void;
  openSearchResults: () => void;
  closeSearchResults: () => void;

  triggerEcho: (nodeId: string) => void;
  triggerRipple: (nodeId: string) => void;
  clearAnimations: () => void;
}

const DEFAULT_CAMERA = {
  lat: 20,
  lng: 0,
  altitude: 2.5,
};

export const useGlobeStore = create<GlobeState>((set, get) => ({
  // Initial state
  selectedUserId: null,
  hoveredUserId: null,
  highlightedUserIds: [],

  cameraPosition: DEFAULT_CAMERA,
  isAnimating: false,

  searchQuery: '',
  searchResults: [],
  isSearching: false,

  isPanelOpen: false,
  isSearchResultsOpen: false,

  echoingNodeId: null,
  rippleNodeId: null,

  // Actions
  setSelectedUser: (userId) => {
    set({ selectedUserId: userId, isPanelOpen: userId !== null });
  },

  setHoveredUser: (userId) => {
    set({ hoveredUserId: userId });
  },

  setHighlightedUsers: (userIds) => {
    set({ highlightedUserIds: userIds });
  },

  clearHighlights: () => {
    set({ highlightedUserIds: [] });
  },

  setCameraPosition: (position) => {
    set({
      cameraPosition: {
        ...get().cameraPosition,
        ...position,
      },
    });
  },

  flyToUser: (user) => {
    set({
      isAnimating: true,
      cameraPosition: {
        lat: user.location_lat,
        lng: user.location_lng,
        altitude: 0.5, // Zoom in
      },
    });

    // Reset animating flag after animation completes
    setTimeout(() => {
      set({ isAnimating: false });
    }, 2000);
  },

  resetCamera: () => {
    set({
      isAnimating: true,
      cameraPosition: DEFAULT_CAMERA,
    });

    setTimeout(() => {
      set({ isAnimating: false });
    }, 2000);
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setSearchResults: (results) => {
    set({
      searchResults: results,
      highlightedUserIds: results.map((u) => u.id),
      isSearchResultsOpen: results.length > 0,
    });
  },

  setIsSearching: (isSearching) => {
    set({ isSearching });
  },

  clearSearch: () => {
    set({
      searchQuery: '',
      searchResults: [],
      highlightedUserIds: [],
      isSearchResultsOpen: false,
    });
  },

  openPanel: () => {
    set({ isPanelOpen: true });
  },

  closePanel: () => {
    set({ isPanelOpen: false, selectedUserId: null });
  },

  togglePanel: () => {
    const { isPanelOpen } = get();
    set({ isPanelOpen: !isPanelOpen });
  },

  openSearchResults: () => {
    set({ isSearchResultsOpen: true });
  },

  closeSearchResults: () => {
    set({ isSearchResultsOpen: false });
  },

  triggerEcho: (nodeId) => {
    set({ echoingNodeId: nodeId });

    // Clear after animation
    setTimeout(() => {
      set({ echoingNodeId: null });
    }, 1000);
  },

  triggerRipple: (nodeId) => {
    set({ rippleNodeId: nodeId });

    // Clear after animation
    setTimeout(() => {
      set({ rippleNodeId: null });
    }, 3000);
  },

  clearAnimations: () => {
    set({ echoingNodeId: null, rippleNodeId: null });
  },
}));
