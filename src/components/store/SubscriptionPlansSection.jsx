import React from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import Button from '../common/Button';
import { SUBSCRIPTION_PLANS } from '../../data/productsData';

export default function SubscriptionPlansSection({ onSelectPlan }) {
  return (
    <section
      id="subscription-plans"
      className="mt-14 pt-10 border-t border-black/[0.06]"
    >
      {/* ترويسة القسم */}
      <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
        <div className="inline-flex items-center gap-1.5 bg-brand-mint/20 text-brand-mint-dark px-3.5 py-1 rounded-full text-xs font-extrabold">
          <ShieldCheck className="w-4 h-4" />
          <span>تعقيم موثق وإلغاء مرن في أي وقت</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-black leading-[1.35]">
          باقات الاشتراك الشهرية
        </h2>

        <p className="text-neutral-500 text-xs sm:text-sm leading-[1.8]">
          جميع الباقات تشمل الشحن والتوصيل، التعقيم الطبي المعتمد، وإمكانية
          استبدال المقاس كلما كبر طفلك.
        </p>
      </div>

      {/* بطاقات الباقات الثلاث */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isFeatured = plan.featured;

          return (
            <div
              key={plan.id}
              className={`${plan.mobileOrderClass} rounded-[28px] p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 ${
                isFeatured
                  ? 'bg-gradient-to-br from-[#aef0d9] via-[#9be8ce] to-[#87e0c2] shadow-[0_10px_30px_rgba(102,205,170,0.22)] border border-brand-mint/50'
                  : 'bg-white/95 shadow-[0_6px_24px_rgba(0,0,0,0.03)] border border-black/[0.04]'
              }`}
            >
              <div>
                {/* اسم الباقة والشارة */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-lg sm:text-xl font-extrabold text-black">
                    {plan.name}
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                      isFeatured
                        ? 'bg-brand-pink text-white'
                        : 'bg-brand-cream text-brand-ink border border-black/[0.05]'
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>

                {/* السعر الشهري */}
                <div className="flex items-baseline gap-1.5 my-4">
                  <span className="text-3xl sm:text-4xl font-extrabold text-black">
                    {plan.price}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-neutral-600">
                    {plan.currency} / {plan.period}
                  </span>
                </div>

                {/* الوصف */}
                <p className="text-xs sm:text-sm text-neutral-600 leading-[1.8] mb-5">
                  {plan.description}
                </p>

                {/* المزايا */}
                <ul className="space-y-3 mb-7">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-brand-ink leading-[1.75]"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-1 ${
                          isFeatured ? 'text-[#0f5132]' : 'text-brand-mint-dark'
                        }`}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* زر اختيار الباقة */}
              {isFeatured ? (
                <Button
                  variant="pink"
                  size="md"
                  fullWidth
                  onClick={() => onSelectPlan?.(plan)}
                  className="shadow-md shadow-brand-pink/20"
                >
                  <Button.Text>اختر الباقة</Button.Text>
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  onClick={() => onSelectPlan?.(plan)}
                  className="bg-white border-neutral-200 text-brand-ink hover:border-brand-pink hover:text-brand-pink"
                >
                  <Button.Text>اختر الباقة</Button.Text>
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}