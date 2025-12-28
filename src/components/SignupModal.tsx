// ===========================================
// Signup Modal Component
// ===========================================

import { useState, useCallback } from 'react';

// -------------------------------------------
// Types
// -------------------------------------------

export interface SignupFormData {
  username: string;
  location: string;
  role: string;
  archetype: 'solo_maker' | 'corporate_solitary' | 'transitioner';
  techStack: string[];
}

interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: SignupFormData) => Promise<void>;
  lang: 'en' | 'zh';
}

// -------------------------------------------
// Localization
// -------------------------------------------

const I18N = {
  en: {
    title: 'Identity Setup',
    close: '[ Close ]',
    lblUsername: 'Username',
    helpUsername: 'Codename (Not Real Name)',
    lblLocation: 'Location',
    helpLocation: 'City Coordinate (Approximate)',
    lblRole: 'Role',
    helpRole: 'Role Definition, Not Job Title',
    lblType: 'Identity Archetype',
    lblStack: 'The Stack (Optional)',
    helpStack: '',
    titleTypeA: 'The Solo Maker',
    descTypeA: 'Building apps or side projects. Seeks tech resonance, dislikes performative social.',
    titleTypeB: 'The Corporate Solitary',
    descTypeB: 'In large tech orgs, often "the only woman". Needs confirmation of peers.',
    titleTypeC: 'The Transitioner',
    descTypeC: 'Learning or switching careers. Wants to see "nodes lighting up ahead".',
    btnSubmit: 'Complete Registration',
    submitting: 'INITIALIZING...',
  },
  zh: {
    title: '身份设定',
    close: '[ 关闭 ]',
    lblUsername: '用户名',
    helpUsername: '（非真实姓名）',
    lblLocation: '城市级坐标',
    helpLocation: '（用于模糊定位）',
    lblRole: '角色定位',
    helpRole: '而非职位头衔',
    lblType: '身份原型选择',
    lblStack: '技术栈 (可选)',
    helpStack: '技术栈选择，用于后续共鸣与筛选，不作为能力评判标准',
    titleTypeA: '独立创作者',
    descTypeA: '正在构建 App 或 Side Project，渴望技术共鸣，不偏好表演式社交',
    titleTypeB: '企业工作者',
    descTypeB: '身处大型科技组织，却常常是"唯一的女性"，需要同类确认感',
    titleTypeC: '转行者',
    descTypeC: '正在学习编程或转行阶段，希望看到"前方已有节点点亮"',
    btnSubmit: '完成注册',
    submitting: '正在初始化...',
  },
};

const TECH_STACKS = ['React', 'Python', 'Rust', 'Go', 'Three.js', 'Solidity', 'Kotlin', 'Node.js', 'TypeScript', 'Swift', 'Vue.js', 'PyTorch'];

const ARCHETYPES = [
  { id: 'solo_maker' as const, icon: 'code', titleKey: 'titleTypeA' as const, descKey: 'descTypeA' as const },
  { id: 'corporate_solitary' as const, icon: 'building', titleKey: 'titleTypeB' as const, descKey: 'descTypeB' as const },
  { id: 'transitioner' as const, icon: 'arrow', titleKey: 'titleTypeC' as const, descKey: 'descTypeC' as const },
];

// -------------------------------------------
// Icons
// -------------------------------------------

function UserIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function TerminalIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
  );
}

function CpuIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M3 9h2m-2 6h2m14-6h2m-2 6h2M9 9h6v6H9V9z" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
    </svg>
  );
}

// -------------------------------------------
// SignupModal Component
// -------------------------------------------

export function SignupModal({ isOpen, onClose, onSubmit, lang }: SignupModalProps) {
  const t = I18N[lang];

  const [username, setUsername] = useState('');
  const [location, setLocation] = useState('');
  const [role, setRole] = useState('');
  const [selectedArchetype, setSelectedArchetype] = useState<SignupFormData['archetype'] | null>(null);
  const [selectedStack, setSelectedStack] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStackToggle = useCallback((tech: string) => {
    setSelectedStack(prev =>
      prev.includes(tech)
        ? prev.filter(t => t !== tech)
        : [...prev, tech]
    );
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!username || !selectedArchetype) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        username,
        location,
        role,
        archetype: selectedArchetype,
        techStack: selectedStack,
      });
      onClose();
    } catch (error) {
      console.error('Signup error:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [username, location, role, selectedArchetype, selectedStack, onSubmit, onClose]);

  const getArchetypeIcon = (icon: string) => {
    switch (icon) {
      case 'code': return <CodeIcon />;
      case 'building': return <BuildingIcon />;
      case 'arrow': return <ArrowIcon />;
      default: return <CodeIcon />;
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center items-center transition-opacity duration-500"
      style={{
        backdropFilter: 'blur(20px)',
        background: 'rgba(5, 5, 8, 0.85)',
      }}
    >
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-8 right-8 text-white/40 hover:text-white transition-colors text-sm tracking-[0.2em] uppercase"
      >
        {t.close}
      </button>

      {/* Form Container */}
      <div className="w-full max-w-md h-full md:h-auto md:max-h-[95vh] overflow-y-auto p-8 scrollbar-hide">
        {/* Header */}
        <div className="mb-12 text-center pt-8">
          <h2 className="text-2xl text-white font-light tracking-[0.3em] uppercase mb-4">
            {t.title}
          </h2>
          <div className="h-px w-8 bg-white/20 mx-auto" />
        </div>

        {/* 1. Username */}
        <div className="mb-10 relative">
          <label className="flex items-center text-[13px] font-bold tracking-[0.15em] text-white/90 uppercase mb-3">
            <span className="mr-2.5 opacity-70"><UserIcon /></span>
            {t.lblUsername}
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-transparent border-0 border-b border-white/15 text-white text-base py-2 outline-none focus:border-white/80 transition-colors"
            placeholder=""
          />
          <span className="text-[11px] text-white/40 mt-1.5 block tracking-wide">
            {t.helpUsername}
          </span>
        </div>

        {/* 2. Location */}
        <div className="mb-10 relative">
          <label className="flex items-center text-[13px] font-bold tracking-[0.15em] text-white/90 uppercase mb-3">
            <span className="mr-2.5 opacity-70"><MapPinIcon /></span>
            {t.lblLocation}
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-transparent border-0 border-b border-white/15 text-white text-base py-2 outline-none focus:border-white/80 transition-colors"
            placeholder=""
          />
          <span className="text-[11px] text-white/40 mt-1.5 block tracking-wide">
            {t.helpLocation}
          </span>
        </div>

        {/* 3. Role */}
        <div className="mb-10 relative">
          <label className="flex items-center text-[13px] font-bold tracking-[0.15em] text-white/90 uppercase mb-3">
            <span className="mr-2.5 opacity-70"><TerminalIcon /></span>
            {t.lblRole}
          </label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-transparent border-0 border-b border-white/15 text-white text-base py-2 outline-none focus:border-white/80 transition-colors"
            placeholder=""
          />
          <span className="text-[11px] text-white/40 mt-1.5 block tracking-wide">
            {t.helpRole}
          </span>
        </div>

        {/* 4. Identity Archetype */}
        <div className="mb-10">
          <label className="flex items-center text-[13px] font-bold tracking-[0.15em] text-white/90 uppercase mb-4">
            <span className="mr-2.5 opacity-70"><LayersIcon /></span>
            {t.lblType}
          </label>
          <div className="flex flex-col gap-4">
            {ARCHETYPES.map((archetype) => (
              <div
                key={archetype.id}
                onClick={() => setSelectedArchetype(archetype.id)}
                className={`relative border p-5 cursor-pointer transition-all overflow-hidden ${
                  selectedArchetype === archetype.id
                    ? 'border-white/50 bg-white/[0.06]'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/50 hover:bg-white/[0.06]'
                }`}
              >
                {/* Selection indicator */}
                {selectedArchetype === archetype.id && (
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-white" />
                )}
                <div className="flex items-center mb-1.5">
                  <span className="mr-3 text-white/80">{getArchetypeIcon(archetype.icon)}</span>
                  <span className="font-bold text-white tracking-wide text-sm">
                    {t[archetype.titleKey]}
                  </span>
                </div>
                <p className="text-xs text-white/50 leading-relaxed pl-7">
                  {t[archetype.descKey]}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Tech Stack */}
        <div className="mb-10">
          <label className="flex items-center text-[13px] font-bold tracking-[0.15em] text-white/90 uppercase mb-3">
            <span className="mr-2.5 opacity-70"><CpuIcon /></span>
            {t.lblStack}
          </label>
          <div className="flex flex-wrap gap-2">
            {TECH_STACKS.map((tech) => (
              <span
                key={tech}
                onClick={() => handleStackToggle(tech)}
                className={`text-[10px] px-3.5 py-1.5 border rounded-full cursor-pointer transition-all tracking-wide ${
                  selectedStack.includes(tech)
                    ? 'border-white bg-white/15 text-white'
                    : 'border-white/15 text-white/60 hover:border-white hover:bg-white/15 hover:text-white'
                }`}
              >
                {tech}
              </span>
            ))}
          </div>
          {t.helpStack && (
            <span className="text-[11px] text-white/40 mt-2 block tracking-wide">
              {t.helpStack}
            </span>
          )}
        </div>

        {/* Submit Button */}
        <div className="mt-12 mb-8 text-center">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !username || !selectedArchetype}
            className={`w-full px-8 py-3 rounded-sm text-xs tracking-[0.3em] uppercase font-bold border transition-all ${
              isSubmitting || !username || !selectedArchetype
                ? 'border-white/20 bg-white/5 text-white/40 cursor-not-allowed'
                : 'border-white/30 bg-white/5 text-white/60 hover:bg-white/15 hover:border-white/80 hover:text-white'
            }`}
          >
            {isSubmitting ? t.submitting : t.btnSubmit}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SignupModal;
