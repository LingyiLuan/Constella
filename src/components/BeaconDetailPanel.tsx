// ===========================================
// Beacon Detail Panel Component
// Shows detailed view of a beacon with Echo action
// ===========================================

import type { BeaconPublic } from '@/types';

interface BeaconDetailPanelProps {
  beacon: BeaconPublic;
  onClose: () => void;
  onEcho: (beaconId: string) => void;
  lang: 'en' | 'zh';
}

const I18N = {
  en: {
    heading: 'Beacon Signal',
    lblLocation: 'Origin',
    lblPosted: 'Posted',
    lblExpires: 'Expires',
    lblEchoes: 'Echoes',
    btnEcho: 'Send Echo',
    echoSent: 'Echo Sent',
    close: 'Close',
    ago: 'ago',
    inHours: 'in',
    hours: 'hours',
    staticLabel: 'Persistent',
  },
  zh: {
    heading: '信标信号',
    lblLocation: '来源',
    lblPosted: '发布于',
    lblExpires: '过期于',
    lblEchoes: '回响',
    btnEcho: '发送回响',
    echoSent: '回响已发送',
    close: '关闭',
    ago: '前',
    inHours: '',
    hours: '小时后',
    staticLabel: '持久信标',
  },
};

// Desaturated, muted colors matching Globe beacon markers
const BEACON_TYPE_INFO = {
  OFFER: {
    labelEn: 'Offer',
    labelZh: '提供',
    color: 'sage',
    hex: '#5a8a7a',
    hexLight: '#7aaa9a',
    bgColor: 'rgba(90, 138, 122, 0.1)'
  },
  REQUEST: {
    labelEn: 'Request',
    labelZh: '寻求',
    color: 'steel',
    hex: '#6a8a9a',
    hexLight: '#8aaaba',
    bgColor: 'rgba(106, 138, 154, 0.1)'
  },
  RESOURCE: {
    labelEn: 'Resource',
    labelZh: '资源',
    color: 'lavender',
    hex: '#7a6a8a',
    hexLight: '#9a8aaa',
    bgColor: 'rgba(122, 106, 138, 0.1)'
  },
  PROJECT: {
    labelEn: 'Project',
    labelZh: '项目',
    color: 'sand',
    hex: '#9a8a6a',
    hexLight: '#baaa8a',
    bgColor: 'rgba(154, 138, 106, 0.1)'
  },
};

function formatTimeAgo(dateString: string, lang: 'en' | 'zh'): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) {
    return lang === 'en' ? `${diffDays}d ${I18N[lang].ago}` : `${diffDays}天${I18N[lang].ago}`;
  }
  if (diffHours > 0) {
    return lang === 'en' ? `${diffHours}h ${I18N[lang].ago}` : `${diffHours}小时${I18N[lang].ago}`;
  }
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  return lang === 'en' ? `${diffMinutes}m ${I18N[lang].ago}` : `${diffMinutes}分钟${I18N[lang].ago}`;
}

function formatExpiresIn(dateString: string | undefined, lang: 'en' | 'zh'): string {
  if (!dateString) return I18N[lang].staticLabel;

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();

  if (diffMs <= 0) return lang === 'en' ? 'Expired' : '已过期';

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (lang === 'en') {
    return `${I18N[lang].inHours} ${diffHours} ${I18N[lang].hours}`;
  }
  return `${diffHours}${I18N[lang].hours}`;
}

// Echo wave animation component
function EchoWaves() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="absolute w-16 h-16 rounded-full border border-emerald-500/30 animate-ripple"
          style={{ animationDelay: `${i * 0.4}s` }}
        />
      ))}
    </div>
  );
}

export function BeaconDetailPanel({ beacon, onClose, onEcho, lang }: BeaconDetailPanelProps) {
  const t = I18N[lang];
  const typeInfo = BEACON_TYPE_INFO[beacon.type];

  // Muted, desaturated color classes matching globe aesthetic
  const colorClasses: Record<string, string> = {
    sage: 'text-[#7aaa9a] border-[#5a8a7a]/30 bg-[#5a8a7a]/10 hover:bg-[#5a8a7a]/20',
    steel: 'text-[#8aaaba] border-[#6a8a9a]/30 bg-[#6a8a9a]/10 hover:bg-[#6a8a9a]/20',
    lavender: 'text-[#9a8aaa] border-[#7a6a8a]/30 bg-[#7a6a8a]/10 hover:bg-[#7a6a8a]/20',
    sand: 'text-[#baaa8a] border-[#9a8a6a]/30 bg-[#9a8a6a]/10 hover:bg-[#9a8a6a]/20',
  };

  return (
    <div
      className="fixed top-0 right-0 h-full w-[420px] z-40 flex flex-col animate-slide-in"
      style={{
        background: 'rgba(8, 10, 14, 0.92)',
        backdropFilter: 'blur(30px)',
        borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors z-10"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Header with gradient */}
      <div
        className="px-6 pt-10 pb-6 relative"
        style={{
          background: `linear-gradient(180deg, ${typeInfo.bgColor} 0%, transparent 100%)`,
        }}
      >
        {/* Type badge */}
        <div className="flex items-center gap-2 mb-4">
          <div
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: typeInfo.hexLight }}
          />
          <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-white/60">
            {t.heading}
          </span>
        </div>

        {/* Beacon type and duration */}
        <div className="flex items-center gap-3 mb-4">
          <span
            className="text-xs uppercase tracking-[0.15em] px-2 py-1 rounded"
            style={{
              backgroundColor: `${typeInfo.hex}33`,
              color: typeInfo.hexLight,
            }}
          >
            {lang === 'en' ? typeInfo.labelEn : typeInfo.labelZh}
          </span>
          {beacon.duration === 'dynamic' && beacon.expires_at && (
            <span className="text-xs text-white/40">
              {formatExpiresIn(beacon.expires_at, lang)}
            </span>
          )}
        </div>

        {/* Title */}
        <h2 className="text-2xl text-white font-bold tracking-wide leading-tight">
          {beacon.title}
        </h2>

        {/* Author */}
        <p className="text-sm text-white/50 mt-2">
          by {beacon.user_call_sign}
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-hide">
        {/* Description */}
        {beacon.content && (
          <div className="mb-6">
            <p className="text-[15px] text-white/80 leading-relaxed">
              {beacon.content}
            </p>
          </div>
        )}

        {/* Tags */}
        {beacon.tags && beacon.tags.length > 0 && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              {beacon.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-white/70 hover:bg-white/10 hover:border-white/20 transition-colors"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white/[0.02] p-4 rounded-lg">
            <span className="text-[9px] uppercase tracking-[0.15em] text-white/40 block mb-1.5">
              {t.lblLocation}
            </span>
            <div className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-[13px] text-white font-medium">
                {beacon.location_city}
              </span>
            </div>
            <span className="text-[11px] text-white/30 mt-1 block">
              {beacon.location_country}
            </span>
          </div>

          <div className="bg-white/[0.02] p-4 rounded-lg">
            <span className="text-[9px] uppercase tracking-[0.15em] text-white/40 block mb-1.5">
              {t.lblPosted}
            </span>
            <span className="text-[13px] text-white font-medium">
              {formatTimeAgo(beacon.created_at, lang)}
            </span>
          </div>
        </div>

        {/* Echo count */}
        <div className="bg-white/[0.02] border border-white/5 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[9px] uppercase tracking-[0.15em] text-white/40 block mb-1">
                {t.lblEchoes}
              </span>
              <span className="text-2xl font-bold text-white">
                {beacon.echo_count}
              </span>
            </div>
            <div className="relative w-12 h-12">
              <EchoWaves />
              <div
                className="absolute inset-0 flex items-center justify-center w-6 h-6 m-auto rounded-full"
                style={{ backgroundColor: `${typeInfo.hex}4d` }}
              >
                <svg
                  className="w-3 h-3"
                  style={{ color: typeInfo.hexLight }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Coordinates Display */}
        <div className="bg-white/[0.02] border border-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 text-white/30">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <span className="text-[10px] font-mono tracking-wider">
              {beacon.location_lat?.toFixed(4)}°N, {beacon.location_lng?.toFixed(4)}°E
            </span>
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="px-6 py-5 border-t border-white/5">
        <button
          onClick={() => onEcho(beacon.id)}
          className={`w-full py-3 rounded-lg text-[11px] tracking-[0.2em] uppercase font-bold relative overflow-hidden group border transition-all ${colorClasses[typeInfo.color]}`}
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
            </svg>
            {t.btnEcho}
          </span>
        </button>
      </div>
    </div>
  );
}

export default BeaconDetailPanel;
