import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  X,
  RotateCcw,
  Sparkles,
  MessageCircle,
  Loader2,
} from 'lucide-react';
import { getUserToken } from '../../services/ordersAndSubscriptionsService';

function AnimatedKidFace({ isOpen, isTyping }) {
  return (
    <div className="relative w-12 h-12 rounded-full bg-[#fff4e6] border-2 border-[#f7b2c4] flex items-center justify-center shadow-inner overflow-hidden">
      <svg
        viewBox="0 0 64 64"
        className="w-10 h-10"
        aria-hidden="true"
      >
        {/* خدود ناعمة */}
        <circle cx="17" cy="39" r="4.5" fill="#f8c8dc" opacity="0.85" />
        <circle cx="47" cy="39" r="4.5" fill="#f8c8dc" opacity="0.85" />

        {/* العيون مع حركة فتح وإغماض تلقائية */}
        <g
          className="kid-blink"
          style={{ transformOrigin: '32px 32px' }}
        >
          <circle cx="23" cy="32" r="3.4" fill="#1e293b" />
          <circle cx="24.2" cy="30.8" r="1.1" fill="#ffffff" />

          <circle cx="41" cy="32" r="3.4" fill="#1e293b" />
          <circle cx="42.2" cy="30.8" r="1.1" fill="#ffffff" />
        </g>

        {/* الفم */}
        {isTyping ? (
          <ellipse cx="32" cy="43" rx="3.2" ry="4" fill="#e86f8b" />
        ) : (
          <path
            d="M25.5 41.5 Q32 47 38.5 41.5"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        )}

        {/* خصلة لطيفة أعلى الرأس */}
        <path
          d="M30 12 Q34 7 38 12"
          fill="none"
          stroke="#66cdaa"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>

      {isOpen && (
        <span className="sr-only">مساعد Rekids الذكي مفتوح</span>
      )}

      <style>{`
        @keyframes rekidsEyeBlink {
          0%, 88%, 100% {
            transform: scaleY(1);
          }
          92%, 96% {
            transform: scaleY(0.08);
          }
        }
        .kid-blink {
          animation: rekidsEyeBlink 4.2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}

async function sendChatToBackend({ message, history }) {
  const token = getUserToken();
  const headers = {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch('/api/ai/chat', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message,
      history,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || 'تعذّر الحصول على رد من المساعد الذكي.'
    );
  }

  const replyText =
    typeof data?.reply === 'string'
      ? data.reply
      : typeof data?.message === 'string'
      ? data.message
      : typeof data?.data?.reply === 'string'
      ? data.data.reply
      : 'تم استلام رسالتك بنجاح.';

  return replyText;
}

export default function AiChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [history, setHistory] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [history, isOpen, isSending]);

  const handleNewChat = () => {
    setHistory([]);
    setInputText('');
    setErrorMsg('');
    inputRef.current?.focus();
  };

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    const cleanMessage = inputText.trim();
    if (!cleanMessage || isSending) return;

    setErrorMsg('');
    const currentHistory = [...history];
    const userTurn = { role: 'user', content: cleanMessage };

    setHistory((prev) => [...prev, userTurn]);
    setInputText('');
    setIsSending(true);

    try {
      const reply = await sendChatToBackend({
        message: cleanMessage,
        history: currentHistory,
      });

      const modelTurn = { role: 'model', content: reply };
      setHistory((prev) => [...prev, modelTurn]);
    } catch (err) {
      setErrorMsg(err?.message || 'حدث خطأ أثناء الاتصال بالمساعد.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3"
    >
      {/* نافذة الشات المنبثقة */}
      {isOpen && (
        <div className="w-[330px] sm:w-[375px] max-h-[520px] rounded-[28px] bg-gradient-to-b from-[#fff9f2] via-[#fff4e6] to-[#f7f3ff] shadow-[0_16px_45px_rgba(0,0,0,0.14)] border border-black/[0.06] flex flex-col overflow-hidden">
          {/* هيدر الشات */}
          <div className="px-4 py-3.5 bg-white/95 border-b border-black/[0.05] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5">
              <AnimatedKidFace isOpen={isOpen} isTyping={isSending} />
              <div className="text-right">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold text-black">
                    صديق Rekids الذكي
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-[#e86f8b]" />
                </div>
                <p className="text-[11px] font-bold text-[#157347]">
                  يساعدك بالمقاسات والباقات والطلبات
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleNewChat}
                title="محادثة جديدة"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold bg-[#fff4e6] hover:bg-[#ffe4e8] text-brand-ink transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#e86f8b]" />
                <span>جديدة</span>
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="إغلاق المحادثة"
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200/80 text-neutral-600 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* منطقة الرسائل */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[250px]">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-3 py-6 space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#c9f3e2] text-[#0f5132] flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <p className="text-sm font-extrabold text-black">
                  أهلاً بكِ في مساعد Rekids!
                </p>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  اسألي عن ملابس الأطفال، الباقات الشهرية، التبديل، أو أي
                  استفسار يخطر ببالك.
                </p>
              </div>
            ) : (
              history.map((item, index) => {
                const isUser = item.role === 'user';
                return (
                  <div
                    key={`${item.role}-${index}`}
                    className={`flex ${
                      isUser ? 'justify-start' : 'justify-end'
                    }`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-2xs whitespace-pre-line ${
                        isUser
                          ? 'bg-[#e86f8b] text-white font-bold rounded-br-sm'
                          : 'bg-white text-brand-ink border border-black/[0.05] font-semibold rounded-bl-sm'
                      }`}
                    >
                      {item.content}
                    </div>
                  </div>
                );
              })
            )}

            {isSending && (
              <div className="flex justify-end">
                <div className="bg-white border border-black/[0.05] rounded-2xl px-3.5 py-2 text-xs font-bold text-neutral-500 inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#e86f8b]" />
                  <span>جاري التفكير...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-50 border border-[#e86f8b]/40 text-[#8a1c31] rounded-2xl px-3 py-2 text-xs font-bold text-right">
                {errorMsg}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* حقل إدخال الرسالة فقط */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-white/95 border-t border-black/[0.05] flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="اكتبي سؤالك هنا..."
              disabled={isSending}
              className="flex-1 rounded-2xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-xs sm:text-sm text-brand-ink focus:bg-white focus:outline-none focus:border-[#e86f8b]"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isSending}
              aria-label="إرسال الرسالة"
              className="w-10 h-10 rounded-2xl bg-[#e86f8b] hover:bg-[#d65b78] disabled:opacity-45 text-white flex items-center justify-center shrink-0 transition-colors shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* الزر العائم بوجه الطفل المتحرك */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="فتح مساعد Rekids"
        className="group flex items-center gap-2.5 pr-2 pl-4 py-2 rounded-full bg-white hover:bg-[#fff9f2] border border-black/[0.07] shadow-[0_10px_28px_rgba(0,0,0,0.12)] transition-all duration-200 hover:-translate-y-0.5"
      >
        <AnimatedKidFace isOpen={isOpen} isTyping={isSending} />
        <span className="text-xs sm:text-sm font-extrabold text-brand-ink">
          {isOpen ? 'إخفاء المساعد' : 'اسألي صديق Rekids'}
        </span>
      </button>
    </div>
  );
}