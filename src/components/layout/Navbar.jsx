import React, { useState } from 'react';
import { Menu, X, LogOut, User } from 'lucide-react';
import logo from '../../assets/images/logo.svg';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { label: 'من نحن', href: '#about', type: 'scroll' },
  { label: 'كيف تعمل', href: '#how-it-works', type: 'scroll' },
  { label: 'الباقات', action: 'packages', type: 'route' },
  { label: 'المتجر', action: 'store', type: 'route' },
];

export default function Navbar({ onNavigateAuth, onComingSoon }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();

  const handleLinkClick = (e, link) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (link.type === 'scroll') {
      const target = document.querySelector(link.href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (onComingSoon) {
      onComingSoon(link.label);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 w-full  bg-brand-cream/90 backdrop-blur-md border-b border-black/[0.05]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 md:h-[88px] flex items-center justify-between">
      
      {/* اليمين: اللوغو متجاوب وبدون ارتفاع زائد على الموبايل */}
        <a
          href="#top"
          className="inline-flex items-center shrink-0 focus:outline-none"
        >
          <img
            src={logo}
            alt="Rekids - لكل مرحلة حكاية"
            className="block h-24 sm:h-14 md:h-20 w-auto max-w-[115px] sm:max-w-[145px] md:max-w-none object-contain transition-all duration-200"
          />
        </a>

        {/* المنتصف: روابط التنقل للشاشات المتوسطة والكبيرة */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href || '#'}
              onClick={(e) => handleLinkClick(e, link)}
              className="text-brand-ink hover:text-brand-pink font-semibold text-base transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* اليسار: أزرار المصادقة أو معلومات المستخدم */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white/80 px-3.5 py-2 rounded-xl border border-brand-mint/30">
                <User className="w-4 h-4 text-brand-mint-dark" />
                <span className="text-sm font-bold text-brand-ink">
                  {user?.fullName || user?.name || 'أهلاً بك'}
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={logout}>
                <Button.Icon>
                  <LogOut className="w-4 h-4" />
                </Button.Icon>
                <Button.Text>خروج</Button.Text>
              </Button>
            </div>
          ) : (
            <>
              <Button
                variant="pink"
                size="sm"
                onClick={() => onNavigateAuth?.('register')}
              >
                <Button.Text>اشترك الآن</Button.Text>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-neutral-200 text-brand-ink hover:border-brand-pink hover:text-brand-pink bg-white"
                onClick={() => onNavigateAuth?.('login')}
              >
                <Button.Text>تسجيل دخول</Button.Text>
              </Button>
            </>
          )}
        </div>

        {/* زر القائمة للموبايل */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-xl text-brand-ink hover:bg-white/60 transition-colors"
          aria-label="القائمة"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* القائمة المنسدلة للموبايل */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-brand-cream/95 backdrop-blur-md border-b border-black/[0.05] px-4 pt-3 pb-5 space-y-3">
          <nav className="flex flex-col space-y-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href || '#'}
                onClick={(e) => handleLinkClick(e, link)}
                className="px-3 py-2 rounded-xl text-brand-ink hover:bg-white/70 font-semibold text-base"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-2 border-t border-black/[0.06] flex flex-col gap-2">
            {isAuthenticated ? (
              <Button variant="outline" fullWidth onClick={logout}>
                <Button.Icon>
                  <LogOut className="w-4 h-4" />
                </Button.Icon>
                <Button.Text>تسجيل الخروج</Button.Text>
              </Button>
            ) : (
              <>
                <Button
                  variant="pink"
                  fullWidth
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateAuth?.('register');
                  }}
                >
                  <Button.Text>اشترك الآن</Button.Text>
                </Button>
                <Button
                  variant="outline"
                  fullWidth
                  className="bg-white"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateAuth?.('login');
                  }}
                >
                  <Button.Text>تسجيل دخول</Button.Text>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}