// ===========================================
// Home Page - Main Globe View
// ===========================================

import { useState, useEffect, useCallback, useRef, KeyboardEvent } from 'react';
import { Globe } from '@/components/Globe';
import { SearchResultsPanel } from '@/components/SearchResultsPanel';
import { SignupModal, type SignupFormData } from '@/components/SignupModal';
import { ProfileSidebar, type UserProfile } from '@/components/ProfileSidebar';
import { UserDetailPanel } from '@/components/UserDetailPanel';
import { BeaconEmitButton } from '@/components/BeaconEmitButton';
import { BeaconTypeSelector } from '@/components/BeaconTypeSelector';
import { BeaconCreateModal } from '@/components/BeaconCreateModal';
import { BeaconDetailPanel } from '@/components/BeaconDetailPanel';
import { SendSignalModal } from '@/components/SendSignalModal';
import { useAuth } from '@/hooks/useAuth';
import { useUsers } from '@/hooks/useUsers';
import { useAISearch } from '@/hooks/useAISearch';
import { useLinks } from '@/hooks/useLinks';
import type { UserPublic, BeaconType, BeaconPublic, CreateBeaconInput } from '@/types';

// -------------------------------------------
// Localization
// -------------------------------------------

const I18N = {
  en: {
    login: 'Log In',
    signup: 'Sign Up',
    slogan: 'In the silence of data,<br>we hear each other breathe.',
    aiLabel: 'Powered by AI',
    loader: 'Connecting Neural Mesh...',
    nodesLabel: 'NODES ACTIVE',
    searching: 'Searching...',
    noResults: 'No matching nodes found',
    clearSearch: 'Clear',
    prompts: [
      'Analyzing global neural patterns...',
      'Connecting to silent nodes...',
      'Searching for resonance frequencies...',
      'Where are the developers in Tokyo?',
      'Show me backend engineers...',
    ],
  },
  zh: {
    login: '登录',
    signup: '注册',
    slogan: '在数据的静默中<br>听见彼此的呼吸',
    aiLabel: '由 AI 驱动',
    loader: '正在建立神经连接...',
    nodesLabel: '节点活跃',
    searching: '搜索中...',
    noResults: '未找到匹配节点',
    clearSearch: '清除',
    prompts: [
      '正在分析全球神经元网络...',
      '连接到静默节点...',
      '搜索共振频率...',
      '东京的开发者在哪里？',
      '向我展示后端工程师...',
    ],
  },
};

type Lang = 'en' | 'zh';

// -------------------------------------------
// HomePage Component
// -------------------------------------------

export default function HomePage() {
  const { isAuthenticated, hasProfile, loginWithGitHub, profile } = useAuth();
  const { users } = useUsers(); // users are loaded automatically on mount
  const { search, results, isSearching, parsedQuery, hasSearched, clearResults } = useAISearch();
  const { sendRequest, isSending: isSendingSignal, error: signalError } = useLinks(profile?.id ?? null);

  const [lang, setLang] = useState<Lang>('en');
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredUser, setHoveredUser] = useState<UserPublic | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [searchPlaceholder, setSearchPlaceholder] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // New component state
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showProfileSidebar, setShowProfileSidebar] = useState(false);
  const [localUserProfile, setLocalUserProfile] = useState<UserProfile | null>(null);
  const [bloomStrength, setBloomStrength] = useState(0.4);
  const [selectedUser, setSelectedUser] = useState<UserPublic | null>(null);

  // Beacon state
  const [showBeaconTypeSelector, setShowBeaconTypeSelector] = useState(false);
  const [showBeaconCreateModal, setShowBeaconCreateModal] = useState(false);
  const [selectedBeaconType, setSelectedBeaconType] = useState<BeaconType | null>(null);
  const [selectedBeacon, setSelectedBeacon] = useState<BeaconPublic | null>(null);
  const [mockBeacons, setMockBeacons] = useState<BeaconPublic[]>([]);
  const [newBeaconId, setNewBeaconId] = useState<string | null>(null);

  // Search ripple effect state
  const [searchRipple, setSearchRipple] = useState(false);

  // Send Signal modal state
  const [showSignalModal, setShowSignalModal] = useState(false);
  const [signalTargetUser, setSignalTargetUser] = useState<UserPublic | null>(null);

  // Check if search results panel should show
  const showResultsPanel = hasSearched && results.length > 0;

  // Calculate earth offset for parallax when any right-side panel is open
  // Positive X moves globe RIGHT, so left side is visible (panels open on right)
  const earthOffsetX = showProfileSidebar || selectedUser || showResultsPanel ? 8 : 0;

  // Determine which users to display on globe
  const displayUsers = hasSearched && results.length > 0 ? results : users;

  // Debug: Log what users are being passed to Globe
  useEffect(() => {
    console.log('[HomePage] displayUsers changed:', {
      hasSearched,
      resultsCount: results.length,
      usersCount: users.length,
      displayUsersCount: displayUsers.length,
      displayUsers: displayUsers.map(u => ({
        call_sign: u.call_sign,
        lat: u.location_lat,
        lng: u.location_lng
      }))
    });
  }, [displayUsers, hasSearched, results.length, users.length]);

  const t = I18N[lang];

  // Typewriter effect for search
  const promptIdxRef = useRef(0);
  const charIdxRef = useRef(0);
  const isDeletingRef = useRef(false);

  useEffect(() => {
    const typeWriter = () => {
      const prompts = t.prompts;
      const currentText = prompts[promptIdxRef.current];

      if (isDeletingRef.current) {
        setSearchPlaceholder(currentText.substring(0, charIdxRef.current - 1));
        charIdxRef.current--;
      } else {
        setSearchPlaceholder(currentText.substring(0, charIdxRef.current + 1));
        charIdxRef.current++;
      }

      let delay = isDeletingRef.current ? 40 : 80;

      if (!isDeletingRef.current && charIdxRef.current === currentText.length) {
        isDeletingRef.current = true;
        delay = 2000;
      } else if (isDeletingRef.current && charIdxRef.current === 0) {
        isDeletingRef.current = false;
        promptIdxRef.current = (promptIdxRef.current + 1) % prompts.length;
        delay = 500;
      }

      return setTimeout(typeWriter, delay);
    };

    const timeout = typeWriter();
    return () => clearTimeout(timeout);
  }, [t.prompts]);

  // Loading screen
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleSearchClick = useCallback(() => {
    // Search is now available to everyone
  }, []);

  const handleSearchSubmit = useCallback(async () => {
    if (!searchQuery.trim()) return;

    // Trigger ripple effect on globe
    setSearchRipple(true);
    // Reset ripple state after animation
    setTimeout(() => setSearchRipple(false), 100);

    await search(searchQuery);
  }, [searchQuery, search]);

  const handleSearchKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    } else if (e.key === 'Escape') {
      setSearchQuery('');
      clearResults();
      searchInputRef.current?.blur();
    }
  }, [handleSearchSubmit, clearResults]);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    clearResults();
  }, [clearResults]);

  // Handle signup form submission
  const handleSignupSubmit = useCallback(async (data: SignupFormData) => {
    // Create local user profile from signup data
    const newProfile: UserProfile = {
      username: data.username,
      location: data.location,
      role: data.role,
      archetype: data.archetype,
      techStack: data.techStack,
      experiences: [],
    };
    setLocalUserProfile(newProfile);

    // Show welcome notification with bloom effect
    setBloomStrength(1.8);
    setTimeout(() => setBloomStrength(0.4), 1500);

    const welcomeMsg = lang === 'en' ? 'NODE ONLINE · SIGNAL ACTIVE' : '节点已上线 · 信号已激活';
    setNotification(welcomeMsg);
    setTimeout(() => setNotification(null), 4000);
  }, [lang]);

  // Handle profile update
  const handleProfileUpdate = useCallback((updatedProfile: UserProfile) => {
    setLocalUserProfile(updatedProfile);
  }, []);

  const handleNodeHover = useCallback((user: UserPublic | null) => {
    setHoveredUser(user);
  }, []);

  // Handle clicking on a user from search results or globe
  const handleUserClick = useCallback((user: UserPublic) => {
    setSelectedUser(user);
    // Trigger subtle bloom when viewing a profile
    setBloomStrength(1.2);
    setTimeout(() => setBloomStrength(0.4), 800);
  }, []);

  const handleCloseUserDetail = useCallback(() => {
    setSelectedUser(null);
  }, []);

  // Beacon handlers
  const handleBeaconEmitClick = useCallback(() => {
    setShowBeaconTypeSelector(true);
  }, []);

  const handleBeaconTypeSelect = useCallback((type: BeaconType) => {
    setSelectedBeaconType(type);
    setShowBeaconTypeSelector(false);
    setShowBeaconCreateModal(true);
  }, []);

  const handleBeaconCreate = useCallback(async (data: CreateBeaconInput) => {
    // Mock beacon creation - in production this would call the API
    const newBeacon: BeaconPublic = {
      id: `beacon-${Date.now()}`,
      user_id: 'local-user',
      user_call_sign: localUserProfile?.username || 'Anonymous',
      type: data.type,
      duration: data.duration,
      title: data.title,
      content: data.content,
      tags: data.tags,
      expires_at: data.expires_hours
        ? new Date(Date.now() + data.expires_hours * 60 * 60 * 1000).toISOString()
        : undefined,
      echo_count: 0,
      location_city: localUserProfile?.location || 'Unknown',
      location_country: 'Unknown',
      location_lat: 39.9042 + (Math.random() - 0.5) * 10, // Mock coordinates near Beijing
      location_lng: 116.4074 + (Math.random() - 0.5) * 10,
      created_at: new Date().toISOString(),
    };

    setMockBeacons((prev) => [...prev, newBeacon]);
    setNewBeaconId(newBeacon.id); // Trigger airdrop animation
    setShowBeaconCreateModal(false);
    setSelectedBeaconType(null);

    // Show success notification with bloom effect
    setBloomStrength(1.8);
    setTimeout(() => setBloomStrength(0.4), 1500);

    // Clear newBeaconId after animation completes
    setTimeout(() => setNewBeaconId(null), 3000);

    const successMsg = lang === 'en' ? 'BEACON EMITTED' : '信标已发射';
    setNotification(successMsg);
    setTimeout(() => setNotification(null), 3000);
  }, [localUserProfile, lang]);

  const handleBeaconClick = useCallback((beacon: BeaconPublic) => {
    setSelectedBeacon(beacon);
    setBloomStrength(1.2);
    setTimeout(() => setBloomStrength(0.4), 800);
  }, []);

  const handleCloseBeaconDetail = useCallback(() => {
    setSelectedBeacon(null);
  }, []);

  const handleBeaconEcho = useCallback((beaconId: string) => {
    // Mock echo - in production this would call the API
    setMockBeacons((prev) =>
      prev.map((b) => (b.id === beaconId ? { ...b, echo_count: b.echo_count + 1 } : b))
    );

    // Update selected beacon if it's the one being echoed
    if (selectedBeacon?.id === beaconId) {
      setSelectedBeacon((prev) => prev ? { ...prev, echo_count: prev.echo_count + 1 } : null);
    }

    const echoMsg = lang === 'en' ? 'ECHO SENT' : '回响已发送';
    setNotification(echoMsg);
    setTimeout(() => setNotification(null), 2000);
  }, [selectedBeacon, lang]);

  // Handle opening the send signal modal
  const handleSendSignalClick = useCallback((user: UserPublic) => {
    // Demo mode: no auth check, anyone can send signals
    setSignalTargetUser(user);
    setShowSignalModal(true);
  }, []);

  // Handle actually sending the signal with a message
  const handleSendSignal = useCallback(async (message: string): Promise<boolean> => {
    if (!signalTargetUser) return false;

    // Demo mode: always succeed without calling API
    // In production, uncomment: const success = await sendRequest(signalTargetUser.id, message);
    const success = true;

    if (success) {
      const signalMsg = lang === 'en' ? 'SIGNAL SENT' : '信号已发送';
      setNotification(signalMsg);
      setBloomStrength(1.5);
      setShowSignalModal(false);
      setSignalTargetUser(null);
      setTimeout(() => {
        setBloomStrength(0.4);
        setNotification(null);
      }, 2000);
      return true;
    } else {
      const errorMsg = lang === 'en' ? 'Failed to send signal' : '发送信号失败';
      setNotification(errorMsg);
      setTimeout(() => setNotification(null), 3000);
      return false;
    }
  }, [lang, signalTargetUser]);

  // Handle closing the signal modal
  const handleCloseSignalModal = useCallback(() => {
    setShowSignalModal(false);
    setSignalTargetUser(null);
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'zh' : 'en'));
    // Reset typewriter
    promptIdxRef.current = 0;
    charIdxRef.current = 0;
    isDeletingRef.current = false;
  }, []);

  // Loading screen
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-[#050508] flex items-center justify-center z-50">
        <div className="text-center">
          <h1 className="text-4xl text-white tracking-[0.6em] font-light mb-4">CONSTELLA</h1>
          <p className="text-gray-400 text-xs tracking-[0.3em] uppercase">{t.loader}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#050508]">
      {/* 3D Globe */}
      <Globe
        users={displayUsers}
        beacons={mockBeacons}
        newBeaconId={newBeaconId}
        isSearchActive={showResultsPanel}
        earthOffsetX={earthOffsetX}
        bloomStrength={bloomStrength}
        searchRipple={searchRipple}
        onNodeHover={handleNodeHover}
        onBeaconClick={handleBeaconClick}
      />

      {/* Search Results Panel */}
      {showResultsPanel && (
        <SearchResultsPanel
          results={results}
          parsedQuery={parsedQuery}
          isSearching={isSearching}
          onUserClick={handleUserClick}
          onUserHover={handleNodeHover}
          onClose={handleClearSearch}
        />
      )}

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-10 flex flex-col justify-between p-8 md:p-12">
        {/* Header */}
        <div className="flex justify-between items-start">
          {/* Logo */}
          <div className="pointer-events-auto">
            <h1 className="text-2xl font-bold tracking-[0.25em] text-white" style={{ textShadow: '0 0 10px rgba(255,255,255,0.3)' }}>
              CONSTELLA
            </h1>
            <div className="h-px w-8 bg-white/20 my-2" />
          </div>

          {/* Right: Auth & Lang */}
          <div className="pointer-events-auto flex space-x-6 items-center">
            {/* Node Counter */}
            <div className="hidden md:flex items-center space-x-3 px-4 py-2 bg-white/5 backdrop-blur-sm rounded-sm border border-white/10">
              <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              <span className="text-[10px] text-white/80 font-mono tracking-widest">
                {users.length || 0} {t.nodesLabel}
              </span>
            </div>

            {/* Lang Toggle */}
            <button
              onClick={toggleLang}
              className="text-[10px] tracking-[0.2em] uppercase font-bold text-white/50 hover:text-white transition-colors"
            >
              EN / 中
            </button>

            {isAuthenticated && hasProfile ? (
              <button
                onClick={() => setShowProfileSidebar(true)}
                className="flex items-center space-x-3 px-4 py-2 bg-white/5 backdrop-blur-sm rounded-sm border border-white/10 hover:bg-white/10 transition-colors"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] text-white font-mono tracking-widest uppercase">
                  {profile?.call_sign}
                </span>
              </button>
            ) : localUserProfile ? (
              <button
                onClick={() => setShowProfileSidebar(true)}
                className="flex items-center space-x-3 px-4 py-2 bg-white/5 backdrop-blur-sm rounded-sm border border-white/10 hover:bg-white/10 transition-colors"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] text-white font-mono tracking-widest uppercase">
                  {localUserProfile.username}
                </span>
              </button>
            ) : (
              <>
                <button
                  onClick={loginWithGitHub}
                  className="text-[10px] tracking-[0.2em] uppercase font-bold text-white/60 hover:text-white transition-colors"
                >
                  {t.login}
                </button>
                <button
                  onClick={() => setShowSignupModal(true)}
                  className="px-5 py-2 rounded-sm text-[10px] tracking-[0.2em] uppercase font-bold text-white/60 border border-white/30 bg-white/5 hover:bg-white/15 hover:border-white/80 hover:text-white transition-all"
                >
                  {t.signup}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Notification Area */}
        {(notification || hoveredUser) && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
            <div className="bg-black/40 backdrop-blur-md px-10 py-5 rounded-sm border-t border-white/20 shadow-2xl">
              <p className="text-white text-sm tracking-[0.3em] font-light uppercase">
                {notification || (hoveredUser && `${hoveredUser.class} // ${hoveredUser.location_city}`)}
              </p>
            </div>
          </div>
        )}

        {/* Footer Row */}
        <div className="flex justify-between items-end w-full relative">
          {/* Left: Slogan */}
          <div className="pointer-events-none hidden md:block w-48">
            <p
              className="text-white/50 text-xs font-light tracking-wide leading-relaxed"
              style={{ textShadow: '0 0 5px rgba(255,255,255,0.1)' }}
              dangerouslySetInnerHTML={{ __html: t.slogan }}
            />
          </div>

          {/* Center: AI Search */}
          <div className="pointer-events-auto absolute left-1/2 transform -translate-x-1/2 bottom-0">
            {/* Search Results Info */}
            {hasSearched && (
              <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 flex items-center gap-3">
                <span className="text-[10px] text-white/60 tracking-wider">
                  {results.length > 0 ? `${results.length} nodes found` : t.noResults}
                  {parsedQuery && results.length > 0 && (
                    <span className="text-white/40"> • {parsedQuery.intent}</span>
                  )}
                </span>
                <button
                  onClick={handleClearSearch}
                  className="text-[10px] text-white/40 hover:text-white/80 transition-colors uppercase tracking-wider"
                >
                  {t.clearSearch}
                </button>
              </div>
            )}

            <div className="relative w-[380px] max-w-[80vw]">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClick={handleSearchClick}
                onKeyDown={handleSearchKeyDown}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                readOnly={false}
                placeholder={isSearchFocused || searchQuery ? '' : searchPlaceholder}
                className={`w-full bg-[rgba(20,20,25,0.6)] border backdrop-blur-lg text-white px-5 py-3 rounded-full text-sm font-light outline-none transition-all duration-300 ${
                  searchQuery || isSearchFocused
                    ? 'text-left border-white/50'
                    : 'text-center hover:border-white/50'
                } ${isSearching ? 'border-white/80 animate-pulse' : 'border-white/20'} focus:border-white/90 focus:bg-[rgba(30,30,40,0.9)]`}
                style={{ boxShadow: '0 0 20px rgba(0,0,0,0.5)' }}
              />
              {/* Search button / loading indicator */}
              {searchQuery && (
                <button
                  onClick={handleSearchSubmit}
                  disabled={isSearching}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors"
                >
                  {isSearching ? (
                    <span className="text-[10px] tracking-wider uppercase">{t.searching}</span>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  )}
                </button>
              )}
              <div className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 text-[8px] tracking-[0.2em] text-white/30 uppercase">
                {t.aiLabel}
              </div>
            </div>
          </div>

          {/* Right: Empty space for balance (Signal button removed - now using Beacon) */}
          <div className="w-48 hidden md:block" />
        </div>
      </div>

      {/* Signup Modal */}
      <SignupModal
        isOpen={showSignupModal}
        onClose={() => setShowSignupModal(false)}
        onSubmit={handleSignupSubmit}
        lang={lang}
      />

      {/* Profile Sidebar */}
      {localUserProfile && (
        <ProfileSidebar
          isOpen={showProfileSidebar}
          onClose={() => setShowProfileSidebar(false)}
          profile={localUserProfile}
          onUpdateProfile={handleProfileUpdate}
          lang={lang}
        />
      )}

      {/* User Detail Panel (for viewing other users from search) */}
      {selectedUser && (
        <UserDetailPanel
          user={selectedUser}
          onClose={handleCloseUserDetail}
          onSendSignal={handleSendSignalClick}
          lang={lang}
        />
      )}

      {/* Send Signal Modal */}
      {signalTargetUser && (
        <SendSignalModal
          isOpen={showSignalModal}
          targetUser={signalTargetUser}
          onClose={handleCloseSignalModal}
          onSend={handleSendSignal}
          isSending={isSendingSignal}
          lang={lang}
        />
      )}

      {/* Beacon Emit Button (floating action button) - always visible for now */}
      {!showBeaconTypeSelector && !showBeaconCreateModal && (
        <BeaconEmitButton onClick={handleBeaconEmitClick} lang={lang} />
      )}

      {/* Beacon Type Selector */}
      <BeaconTypeSelector
        isOpen={showBeaconTypeSelector}
        onClose={() => setShowBeaconTypeSelector(false)}
        onSelectType={handleBeaconTypeSelect}
        lang={lang}
      />

      {/* Beacon Create Modal */}
      {selectedBeaconType && (
        <BeaconCreateModal
          isOpen={showBeaconCreateModal}
          beaconType={selectedBeaconType}
          onClose={() => {
            setShowBeaconCreateModal(false);
            setSelectedBeaconType(null);
          }}
          onSubmit={handleBeaconCreate}
          lang={lang}
        />
      )}

      {/* Beacon Detail Panel */}
      {selectedBeacon && (
        <BeaconDetailPanel
          beacon={selectedBeacon}
          onClose={handleCloseBeaconDetail}
          onEcho={handleBeaconEcho}
          lang={lang}
        />
      )}
    </div>
  );
}
