// ===========================================
// Send Signal Modal Component
// Allows users to send a connection request with a message
// ===========================================

import { useState, useCallback } from 'react';
import type { UserPublic } from '@/types';

interface SendSignalModalProps {
  isOpen: boolean;
  targetUser: UserPublic;
  onClose: () => void;
  onSend: (message: string) => Promise<boolean>;
  isSending: boolean;
  lang: 'en' | 'zh';
}

// -------------------------------------------
// Localization
// -------------------------------------------

const I18N = {
  en: {
    title: 'Send Signal',
    subtitle: 'Send a connection request to',
    messagePlaceholder: 'Write a brief message to introduce yourself...',
    messageHint: 'Let them know why you want to connect',
    charCount: 'characters',
    btnSend: 'Send Signal',
    btnSending: 'Sending...',
    btnCancel: 'Cancel',
  },
  zh: {
    title: '发送信号',
    subtitle: '向此节点发送连接请求',
    messagePlaceholder: '写一段简短的自我介绍...',
    messageHint: '让对方知道你为什么想要连接',
    charCount: '字符',
    btnSend: '发送信号',
    btnSending: '发送中...',
    btnCancel: '取消',
  },
};

const MAX_MESSAGE_LENGTH = 280;

// -------------------------------------------
// SendSignalModal Component
// -------------------------------------------

export function SendSignalModal({
  isOpen,
  targetUser,
  onClose,
  onSend,
  isSending,
  lang,
}: SendSignalModalProps) {
  const [message, setMessage] = useState('');
  const t = I18N[lang];

  const handleSubmit = useCallback(async () => {
    const success = await onSend(message.trim());
    if (success) {
      setMessage('');
      onClose();
    }
  }, [message, onSend, onClose]);

  const handleClose = useCallback(() => {
    if (!isSending) {
      setMessage('');
      onClose();
    }
  }, [isSending, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div
        className="relative w-full max-w-md mx-4 animate-scale-in"
        style={{
          background: 'rgba(12, 14, 18, 0.95)',
          backdropFilter: 'blur(30px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        }}
      >
        {/* Close Button */}
        <button
          onClick={handleClose}
          disabled={isSending}
          className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors disabled:opacity-50"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
            </svg>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {t.title}
            </h2>
          </div>
          <p className="text-sm text-white/50">
            {t.subtitle}
          </p>
        </div>

        {/* Target User Info */}
        <div className="px-6 pb-4">
          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/10">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-white/15 to-white/5 flex items-center justify-center text-white font-bold text-sm border border-white/10">
              {targetUser.call_sign.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-white font-medium">{targetUser.call_sign}</h3>
              <p className="text-xs text-white/50">
                {targetUser.class} • {targetUser.location_city}
              </p>
            </div>
          </div>
        </div>

        {/* Message Input */}
        <div className="px-6 pb-4">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
            placeholder={t.messagePlaceholder}
            disabled={isSending}
            rows={4}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-emerald-500/50 focus:bg-white/[0.07] transition-all resize-none disabled:opacity-50"
          />
          <div className="flex items-center justify-between mt-2">
            <p className="text-[10px] text-white/30">{t.messageHint}</p>
            <p className={`text-[10px] ${message.length > MAX_MESSAGE_LENGTH * 0.9 ? 'text-yellow-400' : 'text-white/30'}`}>
              {message.length}/{MAX_MESSAGE_LENGTH} {t.charCount}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={handleClose}
            disabled={isSending}
            className="flex-1 py-3 rounded-lg text-[11px] tracking-[0.15em] uppercase font-bold border border-white/20 text-white/60 hover:text-white hover:border-white/40 transition-all disabled:opacity-50"
          >
            {t.btnCancel}
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSending || message.trim().length === 0}
            className={`flex-1 py-3 rounded-lg text-[11px] tracking-[0.15em] uppercase font-bold transition-all flex items-center justify-center gap-2 ${
              isSending || message.trim().length === 0
                ? 'bg-white/10 text-white/30 cursor-not-allowed'
                : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30 hover:border-emerald-500/60'
            }`}
          >
            {isSending ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {t.btnSending}
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                </svg>
                {t.btnSend}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SendSignalModal;
