// ===========================================
// Profile Sidebar Component
// ===========================================

import { useState, useCallback } from 'react';

// -------------------------------------------
// Types
// -------------------------------------------

export interface UserProfile {
  username: string;
  location: string;
  role: string;
  archetype: string;
  techStack: string[];
  experiences: string[];
}

interface ProfileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onUpdateProfile?: (profile: UserProfile) => void;
  lang: 'en' | 'zh';
}

// -------------------------------------------
// Localization
// -------------------------------------------

const I18N = {
  en: {
    heading: 'Identity Node',
    lblLocation: 'Location',
    lblArchetype: 'Archetype',
    lblStack: 'Tech Stack',
    lblExp: 'Experience Matrix',
    btnAddNode: 'Add Node',
    expPrompt: 'Describe an experience node...',
  },
  zh: {
    heading: '身份节点',
    lblLocation: '城市',
    lblArchetype: '原型',
    lblStack: '技术栈',
    lblExp: '经历矩阵',
    btnAddNode: '添加节点',
    expPrompt: '描述一个关键经历节点...',
  },
};

const ARCHETYPE_LABELS = {
  en: {
    solo_maker: 'Solo Maker',
    corporate_solitary: 'Corporate Solitary',
    transitioner: 'Transitioner',
  },
  zh: {
    solo_maker: '独立创作者',
    corporate_solitary: '企业工作者',
    transitioner: '转行者',
  },
};

// -------------------------------------------
// ProfileSidebar Component
// -------------------------------------------

export function ProfileSidebar({ isOpen, onClose, profile, onUpdateProfile, lang }: ProfileSidebarProps) {
  const t = I18N[lang];
  const [experiences, setExperiences] = useState<string[]>(profile.experiences || []);

  const handleAddExperience = useCallback(() => {
    const text = prompt(t.expPrompt);
    if (text && text.trim()) {
      const newExperiences = [...experiences, text.trim()];
      setExperiences(newExperiences);
      if (onUpdateProfile) {
        onUpdateProfile({ ...profile, experiences: newExperiences });
      }
    }
  }, [t.expPrompt, experiences, profile, onUpdateProfile]);

  const archetypeLabel = ARCHETYPE_LABELS[lang][profile.archetype as keyof typeof ARCHETYPE_LABELS['en']] || profile.archetype;

  return (
    <div
      className={`fixed top-0 right-0 h-full w-[420px] z-30 flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${
        isOpen ? 'translate-x-0' : 'translate-x-[110%]'
      }`}
      style={{
        background: 'rgba(10, 12, 16, 0.85)',
        backdropFilter: 'blur(25px)',
        borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Header */}
      <div className="px-6 pt-8 pb-5 border-b border-white/10 flex justify-between items-center">
        <span className="text-sm font-semibold text-white tracking-[0.1em] uppercase">
          {t.heading}
        </span>
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6 custom-scrollbar">
        {/* Basic Identity */}
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white font-bold text-lg">
              {profile.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-xl text-white font-bold tracking-wider">
                {profile.username}
              </h3>
              <p className="text-xs text-white/50">{profile.role || 'Observer'}</p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-white/[0.03] p-3 rounded">
              <span className="text-[9px] uppercase tracking-[0.1em] text-white/40 block mb-1">
                {t.lblLocation}
              </span>
              <span className="text-[13px] text-white font-medium">
                {profile.location || 'Unknown'}
              </span>
            </div>
            <div className="bg-white/[0.03] p-3 rounded">
              <span className="text-[9px] uppercase tracking-[0.1em] text-white/40 block mb-1">
                {t.lblArchetype}
              </span>
              <span className="text-[13px] text-white font-medium">
                {archetypeLabel}
              </span>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="mt-4">
            <span className="text-[9px] uppercase tracking-[0.1em] text-white/40 block mb-2">
              {t.lblStack}
            </span>
            <div className="flex flex-wrap gap-2">
              {profile.techStack.length > 0 ? (
                profile.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="text-[10px] px-3 py-1.5 border border-white rounded-full text-white bg-white/15"
                  >
                    {tech}
                  </span>
                ))
              ) : (
                <span className="text-[10px] text-white/30">None selected</span>
              )}
            </div>
          </div>
        </div>

        {/* Experience Matrix */}
        <div className="mt-4">
          <div className="flex justify-between items-end mb-4">
            <span className="text-sm font-semibold text-white tracking-[0.1em] uppercase">
              {t.lblExp}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {experiences.map((exp, index) => (
              <div
                key={index}
                className="bg-white/[0.02] border-l-2 border-white/20 px-4 py-3 text-[13px] text-white/80 relative animate-slide-in"
              >
                {/* Timeline dot */}
                <div className="absolute left-[-5px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-black border-2 border-white/50" />
                {exp}
              </div>
            ))}
          </div>

          {/* Add Experience Button */}
          <button
            onClick={handleAddExperience}
            className="w-full mt-4 border border-dashed border-white/20 text-white/50 py-3 text-center rounded text-xs uppercase tracking-[0.1em] hover:border-white/60 hover:text-white hover:bg-white/5 transition-all"
          >
            <span className="inline-flex items-center gap-2">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {t.btnAddNode}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProfileSidebar;
