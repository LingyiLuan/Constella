// ===========================================
// Beacon Create Modal Component
// Multi-step form for creating a beacon
// Step 1: Duration (dynamic/static)
// Step 2: Content (title, description, tags)
// Step 3: Preview & Emit
// ===========================================

import { useState, useCallback } from 'react';
import type { BeaconType, BeaconDuration, CreateBeaconInput } from '@/types';

interface BeaconCreateModalProps {
  isOpen: boolean;
  beaconType: BeaconType;
  onClose: () => void;
  onSubmit: (data: CreateBeaconInput) => Promise<void>;
  lang: 'en' | 'zh';
}

const I18N = {
  en: {
    // Headers
    stepDuration: 'Signal Duration',
    stepContent: 'Beacon Content',
    stepPreview: 'Ready to Emit',

    // Duration step
    dynamicLabel: 'Dynamic Signal',
    dynamicDesc: 'Time-sensitive, expires after set duration',
    staticLabel: 'Static Beacon',
    staticDesc: 'Persistent signal, always visible',
    expiresIn: 'Expires in',
    hours: 'hours',

    // Content step
    titleLabel: 'Title',
    titlePlaceholder: 'Brief, descriptive headline...',
    contentLabel: 'Details',
    contentPlaceholder: 'Share more context...',
    tagsLabel: 'Tags',
    tagsHelp: 'Add up to 5 tags',
    addTag: 'Add',

    // Preview step
    previewNote: 'Your beacon will be visible to others on the constellation',

    // Buttons
    back: 'Back',
    next: 'Next',
    emit: 'Emit Beacon',
    emitting: 'Emitting...',
    close: 'Cancel',
  },
  zh: {
    // Headers
    stepDuration: '信号持续时间',
    stepContent: '信标内容',
    stepPreview: '准备发射',

    // Duration step
    dynamicLabel: '动态信号',
    dynamicDesc: '有时效性，到期后自动消失',
    staticLabel: '静态信标',
    staticDesc: '持久信号，始终可见',
    expiresIn: '有效期',
    hours: '小时',

    // Content step
    titleLabel: '标题',
    titlePlaceholder: '简短描述性标题...',
    contentLabel: '详情',
    contentPlaceholder: '分享更多背景信息...',
    tagsLabel: '标签',
    tagsHelp: '最多添加5个标签',
    addTag: '添加',

    // Preview step
    previewNote: '你的信标将在星座上对其他人可见',

    // Buttons
    back: '返回',
    next: '下一步',
    emit: '发射信标',
    emitting: '发射中...',
    close: '取消',
  },
};

const BEACON_TYPE_INFO = {
  OFFER: { labelEn: 'Offer', labelZh: '提供', color: 'emerald' },
  REQUEST: { labelEn: 'Request', labelZh: '寻求', color: 'cyan' },
  RESOURCE: { labelEn: 'Resource', labelZh: '资源', color: 'violet' },
  PROJECT: { labelEn: 'Project', labelZh: '项目', color: 'amber' },
};

const EXPIRE_OPTIONS = [4, 12, 24, 48, 72];

export function BeaconCreateModal({ isOpen, beaconType, onClose, onSubmit, lang }: BeaconCreateModalProps) {
  const t = I18N[lang];
  const typeInfo = BEACON_TYPE_INFO[beaconType];

  const [step, setStep] = useState(1);
  const [duration, setDuration] = useState<BeaconDuration>('dynamic');
  const [expiresHours, setExpiresHours] = useState(24);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddTag = useCallback(() => {
    const trimmed = tagInput.trim();
    if (trimmed && tags.length < 5 && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  }, [tagInput, tags]);

  const handleRemoveTag = useCallback((tag: string) => {
    setTags(tags.filter(t => t !== tag));
  }, [tags]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  }, [handleAddTag]);

  const handleSubmit = useCallback(async () => {
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        type: beaconType,
        duration,
        title: title.trim(),
        content: content.trim(),
        tags,
        expires_hours: duration === 'dynamic' ? expiresHours : undefined,
      });
      onClose();
    } catch (error) {
      console.error('Beacon emit error:', error);
    } finally {
      setIsSubmitting(false);
    }
  }, [beaconType, duration, title, content, tags, expiresHours, onSubmit, onClose]);

  const canProceed = step === 1 || (step === 2 && title.trim().length > 0);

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
      <div className="w-full max-w-md px-8">
        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1 rounded-full transition-all duration-300 ${
                s === step ? 'w-8 bg-white' : s < step ? 'w-4 bg-white/60' : 'w-4 bg-white/20'
              }`}
            />
          ))}
        </div>

        {/* Beacon type indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className={`w-2 h-2 rounded-full bg-${typeInfo.color}-400`} />
          <span className="text-xs uppercase tracking-[0.2em] text-white/60">
            {lang === 'en' ? typeInfo.labelEn : typeInfo.labelZh}
          </span>
        </div>

        {/* Step 1: Duration */}
        {step === 1 && (
          <div className="animate-fade-in">
            <h2 className="text-xl text-white font-light tracking-[0.2em] uppercase text-center mb-8">
              {t.stepDuration}
            </h2>

            <div className="flex flex-col gap-4 mb-8">
              {/* Dynamic option */}
              <button
                onClick={() => setDuration('dynamic')}
                className={`relative p-5 rounded-lg border text-left transition-all ${
                  duration === 'dynamic'
                    ? 'border-white/40 bg-white/[0.06]'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/30'
                }`}
              >
                {duration === 'dynamic' && (
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-white rounded-l-lg" />
                )}
                <div className="flex items-center gap-3 mb-2">
                  <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-white font-medium">{t.dynamicLabel}</span>
                </div>
                <p className="text-xs text-white/50 pl-8">{t.dynamicDesc}</p>
              </button>

              {/* Static option */}
              <button
                onClick={() => setDuration('static')}
                className={`relative p-5 rounded-lg border text-left transition-all ${
                  duration === 'static'
                    ? 'border-white/40 bg-white/[0.06]'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/30'
                }`}
              >
                {duration === 'static' && (
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-white rounded-l-lg" />
                )}
                <div className="flex items-center gap-3 mb-2">
                  <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  <span className="text-white font-medium">{t.staticLabel}</span>
                </div>
                <p className="text-xs text-white/50 pl-8">{t.staticDesc}</p>
              </button>
            </div>

            {/* Expire duration selector (only for dynamic) */}
            {duration === 'dynamic' && (
              <div className="mb-8 animate-fade-in">
                <span className="text-xs text-white/50 block mb-3">{t.expiresIn}</span>
                <div className="flex gap-2">
                  {EXPIRE_OPTIONS.map((hours) => (
                    <button
                      key={hours}
                      onClick={() => setExpiresHours(hours)}
                      className={`flex-1 py-2 rounded text-xs transition-all ${
                        expiresHours === hours
                          ? 'bg-white/15 text-white border border-white/30'
                          : 'bg-white/5 text-white/50 border border-white/10 hover:border-white/20'
                      }`}
                    >
                      {hours} {t.hours}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Content */}
        {step === 2 && (
          <div className="animate-fade-in">
            <h2 className="text-xl text-white font-light tracking-[0.2em] uppercase text-center mb-8">
              {t.stepContent}
            </h2>

            {/* Title */}
            <div className="mb-6">
              <label className="text-xs uppercase tracking-[0.15em] text-white/60 block mb-2">
                {t.titleLabel}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.titlePlaceholder}
                maxLength={80}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 outline-none focus:border-white/30 transition-colors"
              />
            </div>

            {/* Content */}
            <div className="mb-6">
              <label className="text-xs uppercase tracking-[0.15em] text-white/60 block mb-2">
                {t.contentLabel}
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t.contentPlaceholder}
                maxLength={500}
                rows={4}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 outline-none focus:border-white/30 transition-colors resize-none"
              />
            </div>

            {/* Tags */}
            <div className="mb-6">
              <label className="text-xs uppercase tracking-[0.15em] text-white/60 block mb-2">
                {t.tagsLabel}
                <span className="text-white/30 ml-2">({tags.length}/5)</span>
              </label>

              {/* Tag input */}
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="React, Python..."
                  maxLength={20}
                  className="flex-1 bg-white/[0.03] border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-white/30 transition-colors"
                />
                <button
                  onClick={handleAddTag}
                  disabled={tags.length >= 5 || !tagInput.trim()}
                  className="px-4 py-2 rounded-lg text-xs uppercase tracking-[0.1em] border border-white/20 text-white/60 hover:border-white/40 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  {t.addTag}
                </button>
              </div>

              {/* Tag list */}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 bg-white/10 border border-white/20 rounded-full text-white/80"
                    >
                      {tag}
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="text-white/40 hover:text-white transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Preview */}
        {step === 3 && (
          <div className="animate-fade-in">
            <h2 className="text-xl text-white font-light tracking-[0.2em] uppercase text-center mb-8">
              {t.stepPreview}
            </h2>

            {/* Preview card */}
            <div
              className="rounded-lg border border-white/10 p-5 mb-6"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, transparent 100%)',
              }}
            >
              {/* Type badge */}
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-2 h-2 rounded-full bg-${typeInfo.color}-400`} />
                <span className="text-[10px] uppercase tracking-[0.15em] text-white/50">
                  {lang === 'en' ? typeInfo.labelEn : typeInfo.labelZh}
                  {duration === 'dynamic' && ` · ${expiresHours}h`}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-lg text-white font-medium mb-2">{title}</h3>

              {/* Content */}
              {content && (
                <p className="text-sm text-white/60 mb-4 leading-relaxed">{content}</p>
              )}

              {/* Tags */}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] px-2 py-1 bg-white/5 border border-white/10 rounded-full text-white/60"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <p className="text-xs text-white/40 text-center">{t.previewNote}</p>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex gap-4 mt-10">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 py-3 rounded-lg text-xs uppercase tracking-[0.2em] border border-white/20 text-white/60 hover:border-white/40 hover:text-white transition-all"
            >
              {t.back}
            </button>
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed}
              className="flex-1 py-3 rounded-lg text-xs uppercase tracking-[0.2em] bg-white/10 border border-white/20 text-white hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              {t.next}
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !title.trim()}
              className={`flex-1 py-3 rounded-lg text-xs uppercase tracking-[0.2em] font-bold transition-all ${
                isSubmitting || !title.trim()
                  ? 'bg-white/5 border border-white/10 text-white/30 cursor-not-allowed'
                  : `bg-${typeInfo.color}-500/20 border border-${typeInfo.color}-500/40 text-${typeInfo.color}-400 hover:bg-${typeInfo.color}-500/30`
              }`}
            >
              {isSubmitting ? t.emitting : t.emit}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default BeaconCreateModal;
