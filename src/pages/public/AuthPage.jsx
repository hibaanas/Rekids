import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import authBgDesktop from '../../assets/images/auth-bg.jpg';
import authBgMobile from '../../assets/images/auth-bg-mobile.jpg';
import LoginForm from '../../components/auth/LoginForm';
import RegisterForm from '../../components/auth/RegisterForm';

export default function AuthPage({ initialMode = 'login', onBackToHome }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full bg-brand-cream flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden"
    >
      {/* زر الرجوع للصفحة الرئيسية */}
      {onBackToHome && (
        <button
          type="button"
          onClick={onBackToHome}
          className="fixed top-5 right-5 z-20 inline-flex items-center gap-1.5 bg-white/90 hover:bg-white text-brand-ink hover:text-brand-pink px-4 py-2 rounded-xl shadow-xs border border-black/5 text-sm font-bold transition-all"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>
      )}

      {/* تبديل خلفية الموبايل والديسكتوب */}
      <picture className="absolute inset-0 w-full h-full pointer-events-none select-none z-0">
        <source media="(min-width: 768px)" srcSet={authBgDesktop} />
        <img
          src={authBgMobile}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center"
        />
      </picture>

      {/* محتوى الفورم */}
      <main className="w-full max-w-md z-10 relative px-4">
        {mode === 'login' ? (
          <LoginForm onSwitchToRegister={() => setMode('register')} />
        ) : (
          <RegisterForm onSwitchToLogin={() => setMode('login')} />
        )}
      </main>
    </div>
  );
}