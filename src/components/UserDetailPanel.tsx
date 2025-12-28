// ===========================================
// User Detail Panel Component
// Shows detailed view of a user from search results
// ===========================================

import type { UserPublic } from '@/types';

interface UserDetailPanelProps {
  user: UserPublic;
  onClose: () => void;
  onSendSignal?: (user: UserPublic) => void;
  lang: 'en' | 'zh';
}

// -------------------------------------------
// Localization
// -------------------------------------------

const I18N = {
  en: {
    heading: 'Node Profile',
    lblLocation: 'Location',
    lblRole: 'Role',
    lblSignal: 'Signal Status',
    lblStack: 'Tech Stack',
    btnSendSignal: 'Send Signal',
    close: 'Close',
  },
  zh: {
    heading: '节点档案',
    lblLocation: '城市',
    lblRole: '角色',
    lblSignal: '信号状态',
    lblStack: '技术栈',
    btnSendSignal: '发送信号',
    close: '关闭',
  },
};

// Signal status display
const SIGNAL_INFO: Record<string, { label: string; labelZh: string; color: string; bars: number }> = {
  OPEN_PROTOCOL: { label: 'Open to Connect', labelZh: '开放连接', color: 'text-green-400', bars: 4 },
  BETA_MODE: { label: 'Learning Mode', labelZh: '学习模式', color: 'text-yellow-400', bars: 2 },
  UPLINK: { label: 'Mentor Available', labelZh: '导师在线', color: 'text-cyan-400', bars: 3 },
};

// Class/Role labels
const CLASS_LABELS: Record<string, { en: string; zh: string }> = {
  'Frontend Engineer': { en: 'Frontend Engineer', zh: '前端工程师' },
  'Backend Architect': { en: 'Backend Architect', zh: '后端架构师' },
  'AI Researcher': { en: 'AI Researcher', zh: 'AI 研究员' },
  'Data Scientist': { en: 'Data Scientist', zh: '数据科学家' },
  'DevOps Engineer': { en: 'DevOps Engineer', zh: 'DevOps 工程师' },
  'Mobile Developer': { en: 'Mobile Developer', zh: '移动开发者' },
  'Product Designer': { en: 'Product Designer', zh: '产品设计师' },
  'Engineering Manager': { en: 'Engineering Manager', zh: '工程经理' },
  'Indie Hacker': { en: 'Indie Hacker', zh: '独立开发者' },
  'Student': { en: 'Student', zh: '学生' },
};

// Signal Strength Bars Component
function SignalBars({ filled }: { filled: number }) {
  return (
    <div className="flex gap-1 items-end h-4">
      {[1, 2, 3, 4].map((bar) => (
        <div
          key={bar}
          className={`w-[3px] rounded-sm ${bar <= filled ? 'bg-emerald-400' : 'bg-white/20'}`}
          style={{ height: `${bar * 3 + 4}px` }}
        />
      ))}
    </div>
  );
}

// -------------------------------------------
// UserDetailPanel Component
// -------------------------------------------

export function UserDetailPanel({ user, onClose, onSendSignal, lang }: UserDetailPanelProps) {
  const t = I18N[lang];
  const signalInfo = SIGNAL_INFO[user.signal_status] || SIGNAL_INFO.OPEN_PROTOCOL;
  const classLabel = CLASS_LABELS[user.class]?.[lang] || user.class;

  const handleSendSignal = () => {
    if (onSendSignal) {
      onSendSignal(user);
    }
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
          background: 'linear-gradient(180deg, rgba(16, 185, 129, 0.08) 0%, transparent 100%)',
        }}
      >
        <span className="text-[10px] font-bold text-emerald-400/80 tracking-[0.25em] uppercase block mb-4">
          {t.heading}
        </span>

        {/* Avatar & Name */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-white/15 to-white/5 flex items-center justify-center text-white font-bold text-xl border border-white/10">
            {user.call_sign.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl text-white font-bold tracking-wide">
              {user.call_sign}
            </h2>
            <p className="text-sm text-white/50 mt-0.5">{classLabel}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-hide">
        {/* Signal Status Card */}
        <div className="bg-white/[0.03] border border-white/5 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[9px] uppercase tracking-[0.15em] text-white/40 block mb-1">
                {t.lblSignal}
              </span>
              <span className={`text-sm font-medium ${signalInfo.color}`}>
                {lang === 'en' ? signalInfo.label : signalInfo.labelZh}
              </span>
            </div>
            <SignalBars filled={signalInfo.bars} />
          </div>
        </div>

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
                {user.location_city}
              </span>
            </div>
            <span className="text-[11px] text-white/30 mt-1 block">
              {user.location_country}
            </span>
          </div>

          <div className="bg-white/[0.02] p-4 rounded-lg">
            <span className="text-[9px] uppercase tracking-[0.15em] text-white/40 block mb-1.5">
              {t.lblRole}
            </span>
            <div className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-[13px] text-white font-medium">
                {classLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Tech Stack */}
        {user.tech_stack && user.tech_stack.length > 0 && (
          <div className="mb-6">
            <span className="text-[9px] uppercase tracking-[0.15em] text-white/40 block mb-3">
              {t.lblStack}
            </span>
            <div className="flex flex-wrap gap-2">
              {user.tech_stack.map((tech) => (
                <span
                  key={tech}
                  className="text-[11px] px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-white/80 hover:bg-white/10 hover:border-white/20 transition-colors"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Coordinates Display */}
        <div className="bg-white/[0.02] border border-white/5 rounded-lg p-4 mt-auto">
          <div className="flex items-center gap-2 text-white/30">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <span className="text-[10px] font-mono tracking-wider">
              {user.location_lat?.toFixed(4)}°N, {user.location_lng?.toFixed(4)}°E
            </span>
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="px-6 py-5 border-t border-white/5">
        <button
          onClick={handleSendSignal}
          className="w-full py-3 rounded-lg text-[11px] tracking-[0.2em] uppercase font-bold relative overflow-hidden group border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/50 transition-all"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
            </svg>
            {t.btnSendSignal}
          </span>
        </button>
      </div>
    </div>
  );
}

export default UserDetailPanel;
