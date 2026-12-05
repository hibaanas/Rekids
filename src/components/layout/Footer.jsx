import React from 'react';
import { Mail, MapPin } from 'lucide-react';

export default function Footer({ onComingSoon }) {
  const handleServiceClick = (e, serviceName) => {
    e.preventDefault();
    onComingSoon?.(serviceName);
  };

  return (
    <footer className="bg-   backdrop-blur-md border-t border-black/[0.05] mt-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-right">
          {/* العمود الأول: Rekids */}
          <div className="space-y-3">
            <h3 className="font-display text-2xl font-bold text-#[#1b5e49] tracking-wide">
              Rekids
            </h3>
            <p className="text-neutral-500 text-sm leading-relaxed max-w-xs">
              منصة تأجير واشتراك وإعادة بيع ملابس الأطفال المعقمة - ملابس عالية
              الجودة تكبر مع طفلك وتدعم مستقبلاً أكثر استدامة.
            </p>
          </div>

          {/* العمود الثاني: الخدمات */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-black text-base">الخدمات</h4>
            <ul className="grid grid-cols-2 gap-2 text-sm text-neutral-600">
              {[
                'اشتراك الملابس الشهرية',
                'استبدال المقاسات',
                'بيع الملابس مقابل الرصيد',
                'ملابس المناسبات',
              ].map((service) => (
                <li key={service}>
                  <a
                    href="#"
                    onClick={(e) => handleServiceClick(e, service)}
                    className="hover:text-brand-pink transition-colors inline-flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-mint shrink-0" />
                    <span>{service}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* العمود الثالث: تواصل معنا */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-black text-base">تواصل معنا</h4>
            <ul className="space-y-2.5 text-sm text-neutral-600">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-pink shrink-0" />
                <a
                  href="mailto:rekids@gmail.com"
                  dir="ltr"
                  className="hover:text-brand-pink transition-colors"
                >
                  rekids@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-mint-dark shrink-0" />
                <span>Syria . Hama</span>
              </li>
            </ul>
          </div>
        </div>

        {/* شريط حقوق النشر */}
        <div className="border-t border-neutral-200/70 mt-8 pt-6 text-center text-xs sm:text-sm text-neutral-500">
          © 2026 ما كبرت Rekids. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}