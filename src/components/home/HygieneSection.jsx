import React from 'react';
import { ShieldCheck, Sparkles, Flame, BadgeCheck } from 'lucide-react';
import foldedClothesImg from '../../assets/images/folded-clothes.jpg';

const HYGIENE_STEPS = [
  {
    title: 'غسيل مضاد للحساسية',
    description: 'منظفات نباتية لطيفة على البشرة',
    icon: Sparkles,
  },
  {
    title: 'تعقيم بالبخار الطبي',
    description: 'يقضي على 99.9% من البكتيريا',
    icon: Flame,
  },
  {
    title: 'فحص جودة دقيق',
    description: 'تغليف محكم ومختوم بالضمان',
    icon: BadgeCheck,
  },
];

export default function HygieneSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-14">
      <div className="bg-white/95 backdrop-blur-sm rounded-[30px] p-6 sm:p-8 lg:p-10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-black/[0.04]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* الجانب الأيمن: الشارة والعنوان والخطوات الثلاث */}
          <div className="lg:col-span-7 text-right space-y-5">
            <div className="inline-flex items-center gap-1.5 bg-brand-mint/20 text-brand-mint-dark px-3.5 py-1 rounded-full text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>معايير سلامة معتمدة</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-black">
              تعقيم وعناية موثقة لكل قطعة
            </h2>

            <p className="text-neutral-500 text-sm sm:text-base leading-relaxed">
              صحة طفلك أولويتنا القصوى. تمر كل قطعة ملابس ببروتوكول تعقيم صارم من
              ثلاث مراحل لتصل إلى منزلك أنظف وأنعم من الجديد.
            </p>

            {/* بطاقات المراحل الثلاث */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
              {HYGIENE_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="bg-brand-cream/70 rounded-2xl p-4 text-center border border-brand-pink/10 transition-colors hover:bg-brand-cream"
                  >
                    <div className="w-9 h-9 mx-auto mb-2.5 rounded-xl bg-white text-brand-mint-dark flex items-center justify-center shadow-2xs">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-black text-sm mb-1">
                      {step.title}
                    </h3>
                    <p className="text-xs text-neutral-500 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* الجانب الأيسر: صورة الملابس المطوية */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-[22px] aspect-[4/3] shadow-sm border border-neutral-100">
              <img
                src={foldedClothesImg}
                alt="ملابس أطفال معقمة ومطوية بعناية"
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}