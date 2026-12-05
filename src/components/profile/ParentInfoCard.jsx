import React from 'react';
import { User, Mail, Phone, MapPin, RefreshCw, AlertCircle } from 'lucide-react';
import Button from '../common/Button';

export default function ParentInfoCard({
  profile,
  isLoading,
  isError,
  error,
  onRetry,
}) {
  if (isLoading) {
    return (
      <div className="bg-white/95 rounded-[26px] p-6 sm:p-7 shadow-[0_6px_24px_rgba(0,0,0,0.03)] border border-black/[0.04] space-y-4 animate-pulse">
        <div className="h-6 w-44 bg-brand-cream rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="h-16 bg-brand-cream/70 rounded-2xl" />
          <div className="h-16 bg-brand-cream/70 rounded-2xl" />
          <div className="h-16 bg-brand-cream/70 rounded-2xl" />
          <div className="h-16 bg-brand-cream/70 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white/95 rounded-[26px] p-6 sm:p-7 shadow-[0_6px_24px_rgba(0,0,0,0.03)] border border-brand-pink/30 space-y-4">
        <div className="flex items-center gap-2.5 text-brand-pink">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <h2 className="text-lg font-extrabold text-black">
            تعذّر جلب بيانات الحساب
          </h2>
        </div>
        <p className="text-sm text-neutral-600 leading-relaxed">
          {error?.message || 'حدث خطأ أثناء الاتصال بالخادم لجلب بيانات المستخدم.'}
        </p>
        {onRetry && (
          <Button variant="pink" size="sm" onClick={onRetry}>
            <Button.Icon>
              <RefreshCw className="w-4 h-4" />
            </Button.Icon>
            <Button.Text>إعادة المحاولة</Button.Text>
          </Button>
        )}
      </div>
    );
  }

  const infoItems = [
    {
      label: 'الاسم الكامل',
      value: profile?.fullName || '—',
      icon: User,
      dir: 'rtl',
    },
    {
      label: 'البريد الإلكتروني',
      value: profile?.email || '—',
      icon: Mail,
      dir: 'ltr',
    },
    {
      label: 'رقم الهاتف',
      value: profile?.phoneNumber || '—',
      icon: Phone,
      dir: 'ltr',
    },
    {
      label: 'العنوان',
      value: profile?.address || '—',
      icon: MapPin,
      dir: 'rtl',
    },
  ];

  return (
    <section className="bg-white/95 backdrop-blur-sm rounded-[26px] p-6 sm:p-7 shadow-[0_6px_24px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-5">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-neutral-100">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-black">
            بيانات الحساب
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            المعلومات المسجلة لحساب ولي الأمر في Rekids
          </p>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            title="تحديث البيانات"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-brand-cream text-brand-ink hover:bg-brand-mint/20 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-brand-mint-dark" />
            <span>تحديث</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {infoItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="bg-brand-cream/65 rounded-2xl p-4 border border-black/[0.03] flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-white text-brand-pink flex items-center justify-center shrink-0 shadow-2xs">
                <Icon className="w-5 h-5" />
              </div>

              <div className="min-w-0 flex-1 text-right">
                <span className="text-xs font-semibold text-neutral-500 block">
                  {item.label}
                </span>
                <span
                  dir={item.dir}
                  className={`text-sm sm:text-base font-extrabold text-black block truncate mt-0.5 ${
                    item.dir === 'ltr' ? 'text-right' : ''
                  }`}
                >
                  {item.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}