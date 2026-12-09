import React from 'react';
import { ShoppingBag, Coins, User } from 'lucide-react';
import logoImg from '../../assets/images/logo.svg';
import { useAuth } from '../../context/AuthContext';
import { useUserPoints } from '../../hooks/useProfileAndChildren';
export default function StoreNavbar({
  activeNav = 'store', // 'home' | 'store' | 'swaps' | 'sell'
  points = 120,
  cartCount = 0,
  swapsCount = 0,
  onOpenCart,
  onOpenSwaps,
  onGoHome,
  onGoStore,
  onGoSell,
  onOpenProfileNotice,
}) {
  const { user } = useAuth();
const livePoints = useUserPoints();
  const displayName =
    user?.fullName || user?.name || user?.email?.split('@')[0] || 'سارة م.';
  const initialLetter = displayName.trim().charAt(0) || 'س';

  const navItems = [
    { id: 'home', label: 'الرئيسية', action: () => onGoHome?.() },
    {
      id: 'store',
      label: 'المتجر والباقات',
      action: () =>
        onGoStore
          ? onGoStore()
          : window.scrollTo({ top: 0, behavior: 'smooth' }),
    },
    {
      id: 'swaps',
      label: 'تبديلاتي',
      badge: swapsCount > 0 ? swapsCount : null,
      action: () => onOpenSwaps?.(),
    },
    {
      id: 'sell',
      label: 'بيع مقابل رصيد',
      action: () => onGoSell?.(),
    },
  ];

  return (
    <header
      dir="rtl"
      className="fixed top-0 inset-x-0 z-40 bg-brand-cream/95 backdrop-blur-md border-b border-black/[0.05] shadow-[0_2px_16px_rgba(0,0,0,0.03)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-3">
        {/* صورة اللوغو */}
        <button
          type="button"
          onClick={() => onGoHome?.()}
          aria-label="Rekids - لكل مرحلة حكاية"
          className="flex items-center shrink-0 focus:outline-none"
        >
          <img
            src={logoImg}
            alt="Rekids - لكل مرحلة حكاية"
            className="h-10 sm:h-12 w-auto object-contain select-none"
          />
        </button>

        {/* روابط التنقل الوسطى (ديسكتوب) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-bold">
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className={`relative py-1 inline-flex items-center gap-1.5 transition-colors ${
                  isActive
                    ? 'text-brand-pink font-extrabold'
                    : 'text-neutral-600 hover:text-brand-ink'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-brand-mint text-black text-[10px] font-extrabold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-[2.5px] rounded-full bg-brand-pink" />
                )}
              </button>
            );
          })}
        </nav>

        {/* اليسار: رصيد النقاط + السلة + الملف الشخصي */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* رصيد النقاط */}
          <div className="inline-flex items-center gap-1.5 bg-brand-mint/20 text-brand-mint-dark px-3 py-1.5 rounded-full text-xs sm:text-sm font-extrabold border border-brand-mint/30">
            <Coins className="w-4 h-4 shrink-0" />
            <span>رصيدك: {points} نقطة</span>
          </div>

          {/* أيقونة السلة */}
          <button
            type="button"
            onClick={() => onOpenCart?.()}
            aria-label="سلة المشتريات"
            className="relative w-10 h-10 rounded-full bg-white hover:bg-brand-pink/15 text-brand-ink flex items-center justify-center transition-colors border border-black/[0.05]"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -left-1 min-w-[20px] h-5 px-1 rounded-full bg-brand-pink text-white text-[11px] font-extrabold flex items-center justify-center shadow-2xs">
                {cartCount}
              </span>
            )}
          </button>

          {/* الملف الشخصي */}
          <button
            type="button"
            onClick={() => onOpenProfileNotice?.()}
            className="inline-flex items-center gap-2 bg-white hover:bg-brand-cream border border-neutral-200 pl-3 pr-1.5 py-1 rounded-full transition-colors"
          >
            <span className="w-7 h-7 rounded-full bg-brand-mint/25 text-brand-mint-dark font-extrabold text-xs flex items-center justify-center">
              {initialLetter}
            </span>
            <span className="hidden sm:inline text-xs sm:text-sm font-bold text-brand-ink max-w-[90px] truncate">
              {displayName}
            </span>
            <User className="w-3.5 h-3.5 text-neutral-400 sm:hidden" />
          </button>
        </div>
      </div>

      {/* شريط تنقل سريع للموبايل أسفل الهيدر */}
      <div className="md:hidden border-t border-black/[0.04] bg-brand-cream/95 px-3 py-1.5 flex items-center justify-around text-xs font-bold">
        {navItems.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              className={`px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition-colors ${
                isActive
                  ? 'bg-brand-pink/15 text-brand-pink-dark font-extrabold'
                  : 'text-neutral-600'
              }`}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="px-1.5 py-0.2 rounded-full bg-brand-mint text-black text-[10px] font-extrabold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
}