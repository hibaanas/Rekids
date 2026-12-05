import React from 'react';
import { Sparkles, X } from 'lucide-react';
import patternBg from '../../assets/images/auth-bg.jpg';
import Navbar from '../../components/layout/Navbar';
import HeroSection from '../../components/home/HeroSection';
import ProblemSolutionSection from '../../components/home/ProblemSolutionSection';
import HygieneSection from '../../components/home/HygieneSection';
import Footer from '../../components/layout/Footer';
import Button from '../../components/common/Button';

export default function HomePage({
  onNavigateAuth,
  onProtectedAction,
  activeFeatureModal,
  onCloseFeatureModal,
}) {
  return (
    <div id="top" dir="rtl" className="min-h-screen bg-brand-cream relative">
      {/* خلفية اللابتوب مكررة على طول الصفحة بشفافية ناعمة */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 z-0 opacity-20 overflow-hidden"
        style={{
          backgroundImage: `url(${patternBg})`,
          backgroundRepeat: 'repeat-y',
          backgroundSize: '100% auto',
          backgroundPosition: 'top center',
        }}
      />

      {/* محتوى الصفحة فوق الخلفية */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar
          onNavigateAuth={onNavigateAuth}
          onComingSoon={onProtectedAction}
        />

        <main className="flex-1 pt-16">
          <HeroSection
            onStartSubscription={() => onProtectedAction('الاشتراك الذكي')}
            onExplorePackages={() => onProtectedAction('الباقات الشهرية')}
          />

          <ProblemSolutionSection
            onStartSmartSwap={() => onProtectedAction('التبديل الذكي')}
          />

          <HygieneSection />
        </main>

        <Footer onComingSoon={onProtectedAction} />
      </div>

      {/* تظهر بعد تسجيل الدخول عند اختيار ميزة لسا واجهتها قيد التجهيز */}
      {activeFeatureModal && (
        <div
          className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onCloseFeatureModal}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-xl border border-brand-pink/20 space-y-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onCloseFeatureModal}
              className="absolute top-4 left-4 text-neutral-400 hover:text-brand-ink"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 mx-auto rounded-2xl bg-brand-mint/20 text-brand-mint-dark flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-extrabold text-black">
              تم تسجيل دخولك بنجاح!
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              قسم <span className="font-bold text-brand-pink">«{activeFeatureModal}»</span> قيد التجهيز حالياً وسيكون متاحاً لكِ قريباً.
            </p>

            <Button
              variant="pink"
              fullWidth
              onClick={onCloseFeatureModal}
            >
              <Button.Text>حسناً</Button.Text>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}