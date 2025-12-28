// ===========================================
// Beacon Emit Button Component
// Floating action button with breathing glow effect
// ===========================================

interface BeaconEmitButtonProps {
  onClick: () => void;
  lang: 'en' | 'zh';
}

const I18N = {
  en: {
    label: 'Emit Beacon',
  },
  zh: {
    label: '发射信标',
  },
};

export function BeaconEmitButton({ onClick, lang }: BeaconEmitButtonProps) {
  const t = I18N[lang];

  return (
    <button
      onClick={onClick}
      className="group fixed bottom-8 right-8 z-30 flex items-center gap-3"
      aria-label={t.label}
    >
      {/* Label - appears on hover */}
      <span className="text-[10px] uppercase tracking-[0.2em] text-white/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-2 group-hover:translate-x-0">
        {t.label}
      </span>

      {/* Button with breathing glow */}
      <div className="relative">
        {/* Outer glow rings */}
        <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-beacon-pulse" />
        <div
          className="absolute inset-0 rounded-full bg-emerald-500/10 animate-beacon-pulse"
          style={{ animationDelay: '0.5s' }}
        />

        {/* Main button */}
        <div
          className="relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110"
          style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.3) 0%, rgba(6, 95, 70, 0.4) 100%)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            boxShadow: '0 0 30px rgba(16, 185, 129, 0.3), inset 0 0 20px rgba(16, 185, 129, 0.1)',
          }}
        >
          {/* Plus icon */}
          <svg
            className="w-6 h-6 text-emerald-400 transition-transform duration-300 group-hover:rotate-90"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
        </div>

        {/* Inner breathing core */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-emerald-400 animate-beacon-core"
          style={{
            boxShadow: '0 0 10px rgba(16, 185, 129, 0.8)',
          }}
        />
      </div>
    </button>
  );
}

export default BeaconEmitButton;
