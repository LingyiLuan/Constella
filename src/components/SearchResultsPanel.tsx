// ===========================================
// Search Results Panel Component
// ===========================================

import type { UserPublic, ParsedSearchQuery } from '@/types';

interface SearchResultsPanelProps {
  results: UserPublic[];
  parsedQuery: ParsedSearchQuery | null;
  isSearching: boolean;
  onUserClick?: (user: UserPublic) => void;
  onUserHover?: (user: UserPublic | null) => void;
  onClose: () => void;
}

// Signal status display mapping
const SIGNAL_LABELS: Record<string, { label: string; color: string; bars: number }> = {
  OPEN_PROTOCOL: { label: 'Open', color: 'text-green-400', bars: 4 },
  BETA_MODE: { label: 'Learning', color: 'text-yellow-400', bars: 2 },
  UPLINK: { label: 'Mentor', color: 'text-cyan-400', bars: 3 },
};

// Signal Strength Bars Component
function SignalBars({ filled }: { filled: number }) {
  return (
    <div className="flex gap-0.5 items-end h-2">
      {[1, 2, 3, 4].map((bar) => (
        <div
          key={bar}
          className={`w-[2px] ${bar <= filled ? 'bg-white' : 'bg-white/20'}`}
          style={{ height: `${bar * 2 + 2}px` }}
        />
      ))}
    </div>
  );
}

export function SearchResultsPanel({
  results,
  parsedQuery,
  isSearching,
  onUserClick,
  onUserHover,
  onClose,
}: SearchResultsPanelProps) {
  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-black/80 backdrop-blur-xl border-l border-white/10 z-20 flex flex-col animate-slide-in">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-white text-sm font-medium tracking-wider uppercase">
            Search Results
          </h2>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white transition-colors p-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Query Info */}
        {parsedQuery && (
          <div className="text-[10px] text-white/40 space-y-1">
            <div>
              <span className="text-white/60">Intent:</span> {parsedQuery.intent}
            </div>
            {parsedQuery.filters.location && (
              <div>
                <span className="text-white/60">Location:</span> {parsedQuery.filters.location}
              </div>
            )}
            {parsedQuery.filters.class && parsedQuery.filters.class.length > 0 && (
              <div>
                <span className="text-white/60">Role:</span> {parsedQuery.filters.class.join(', ')}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Results List */}
      <div className="flex-1 overflow-y-auto">
        {isSearching ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-white/40 text-xs tracking-wider uppercase animate-pulse">
              Searching neural mesh...
            </div>
          </div>
        ) : results.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-white/40 text-xs tracking-wider uppercase">
              No nodes found
            </div>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {results.map((user) => (
              <div
                key={user.id}
                className="p-4 hover:bg-white/5 transition-colors cursor-pointer group"
                onClick={() => onUserClick?.(user)}
                onMouseEnter={() => onUserHover?.(user)}
                onMouseLeave={() => onUserHover?.(null)}
              >
                {/* User Header */}
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-white/80 flex-shrink-0">
                      {user.call_sign.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-white text-sm font-medium group-hover:text-cyan-400 transition-colors">
                        {user.call_sign}
                      </h3>
                      <p className="text-white/50 text-[10px] uppercase tracking-wider">
                        {user.class}
                      </p>
                    </div>
                  </div>
                  <SignalBars filled={SIGNAL_LABELS[user.signal_status]?.bars || 2} />
                </div>

                {/* Location */}
                <div className="flex items-center gap-1 text-white/40 text-[10px] mb-2">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{user.location_city}, {user.location_country}</span>
                </div>

                {/* Tech Stack */}
                {user.tech_stack && user.tech_stack.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {user.tech_stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="px-1.5 py-0.5 bg-white/5 text-white/60 text-[9px] rounded"
                      >
                        {tech}
                      </span>
                    ))}
                    {user.tech_stack.length > 4 && (
                      <span className="text-white/30 text-[9px]">
                        +{user.tech_stack.length - 4}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/10">
        <div className="text-[10px] text-white/30 text-center tracking-wider">
          {results.length} node{results.length !== 1 ? 's' : ''} found
        </div>
      </div>
    </div>
  );
}

export default SearchResultsPanel;
