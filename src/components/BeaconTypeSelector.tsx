// ===========================================
// Beacon Type Selector Component
// First step: choose beacon type (OFFER/REQUEST/RESOURCE/PROJECT)
// ===========================================

import type { BeaconType } from '@/types';

interface BeaconTypeSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectType: (type: BeaconType) => void;
  lang: 'en' | 'zh';
}

const I18N = {
  en: {
    heading: 'Emit Beacon',
    subheading: 'Choose your signal type',
    close: 'Cancel',
  },
  zh: {
    heading: '发射信标',
    subheading: '选择信号类型',
    close: '取消',
  },
};

// Desaturated, muted colors matching Globe beacon markers
const BEACON_TYPES: Array<{
  type: BeaconType;
  icon: 'gift' | 'search' | 'book' | 'rocket';
  labelEn: string;
  labelZh: string;
  descEn: string;
  descZh: string;
  colorHex: string;
  bgColor: string;
}> = [
  {
    type: 'OFFER',
    icon: 'gift',
    labelEn: 'Offer',
    labelZh: '提供',
    descEn: 'Share skills, mentorship, or collaboration',
    descZh: '分享技能、导师指导或合作机会',
    colorHex: '#7aaa9a', // Muted sage
    bgColor: 'rgba(90, 138, 122, 0.1)',
  },
  {
    type: 'REQUEST',
    icon: 'search',
    labelEn: 'Request',
    labelZh: '寻求',
    descEn: 'Seek help, advice, or connections',
    descZh: '寻求帮助、建议或人脉',
    colorHex: '#8aaaba', // Muted steel blue
    bgColor: 'rgba(106, 138, 154, 0.1)',
  },
  {
    type: 'RESOURCE',
    icon: 'book',
    labelEn: 'Resource',
    labelZh: '资源',
    descEn: 'Share useful links, tools, or knowledge',
    descZh: '分享有用的链接、工具或知识',
    colorHex: '#9a8aaa', // Muted lavender
    bgColor: 'rgba(122, 106, 138, 0.1)',
  },
  {
    type: 'PROJECT',
    icon: 'rocket',
    labelEn: 'Project',
    labelZh: '项目',
    descEn: 'Showcase your work or find collaborators',
    descZh: '展示作品或寻找协作者',
    colorHex: '#baaa8a', // Muted sand
    bgColor: 'rgba(154, 138, 106, 0.1)',
  },
];

function GiftIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  );
}

function RocketIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
    </svg>
  );
}

function getIcon(icon: string) {
  switch (icon) {
    case 'gift': return <GiftIcon />;
    case 'search': return <SearchIcon />;
    case 'book': return <BookIcon />;
    case 'rocket': return <RocketIcon />;
    default: return <GiftIcon />;
  }
}

export function BeaconTypeSelector({ isOpen, onClose, onSelectType, lang }: BeaconTypeSelectorProps) {
  const t = I18N[lang];

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center items-center animate-fade-in"
      style={{
        backdropFilter: 'blur(20px)',
        background: 'rgba(5, 5, 8, 0.85)',
      }}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-8 right-8 text-white/40 hover:text-white transition-colors text-sm tracking-[0.2em] uppercase"
      >
        {t.close}
      </button>

      {/* Content */}
      <div className="w-full max-w-lg px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-2xl text-white font-light tracking-[0.3em] uppercase mb-3">
            {t.heading}
          </h2>
          <p className="text-sm text-white/50 tracking-wide">
            {t.subheading}
          </p>
          <div className="h-px w-8 bg-white/20 mx-auto mt-4" />
        </div>

        {/* Type Grid */}
        <div className="grid grid-cols-2 gap-4">
          {BEACON_TYPES.map((beaconType) => (
            <button
              key={beaconType.type}
              onClick={() => onSelectType(beaconType.type)}
              className="group relative p-6 rounded-lg border border-white/10 bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.05] transition-all duration-300 text-left"
              style={{
                background: `linear-gradient(135deg, ${beaconType.bgColor} 0%, transparent 100%)`,
              }}
            >
              {/* Icon */}
              <div
                className="mb-4 transition-transform duration-300 group-hover:scale-110"
                style={{ color: beaconType.colorHex }}
              >
                {getIcon(beaconType.icon)}
              </div>

              {/* Label */}
              <h3 className="text-white font-bold text-base tracking-wide mb-2">
                {lang === 'en' ? beaconType.labelEn : beaconType.labelZh}
              </h3>

              {/* Description */}
              <p className="text-xs text-white/50 leading-relaxed">
                {lang === 'en' ? beaconType.descEn : beaconType.descZh}
              </p>

              {/* Hover indicator */}
              <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="w-4 h-4 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default BeaconTypeSelector;
