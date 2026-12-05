import React from 'react';
import { ShieldCheck, Sparkles, Leaf, Shirt, Percent } from 'lucide-react';
import heroChildImg from '../../assets/images/hero-child.jpg';
import Button from '../common/Button';

const HERO_STATS = [
  {
    title: 'مستدامة',
    subtitle: 'لمستقبل أفضل',
    icon: Leaf,
  },
  {
    title: '+12 قطعة',
    subtitle: 'في كل صندوق',
    icon: Shirt,
  },
  {
    title: '65%',
    subtitle: 'توفير سنوي للأهل',
    icon: Percent,
  },
];

export default function HeroSection({ onStartSubscription, onExplorePackages }) {
  return (
    <section id="about" className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-14 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* الجانب الأيمن: النصوص والأزرار والإحصائيات */}
        <div className="lg:col-span-7 text-right space-y-6">
          {/* الشارة العلوية */}
          <div className="inline-flex items-center gap-2 bg-brand-mint/20 text-brand-mint-dark px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>تعقيم طبي موثق 100%</span>
          </div>

          {/* العنوان الرئيسي */}
         <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-black leading-[1.4] lg:leading-[1.35]">
            طفلك عم يكبر بسرعة ؟ خلي خزانته تواكبه بدون ما تثقل ميزانيتك!
          </h1>

          {/* النص التوضيحي */}
          <p className="text-neutral-600 text-base sm:text-lg leading-relaxed max-w-2xl">
            اشتراك ذكي في ملابس الأطفال المعقمة والجاهزة للارتداء، مع إمكانية
            استبدال المقاس بضغطة زر كلما كبر طفلك وبأفضل جودة مستدامة.
          </p>

          {/* أزرار الإجراء */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Button
              variant="pink"
              size="lg"
              onClick={onStartSubscription}
              className="shadow-md shadow-brand-pink/25"
            >
              <Button.Icon>
                <Sparkles className="w-5 h-5" />
              </Button.Icon>
              <Button.Text>ابدئي الاشتراك الآن</Button.Text>
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={onExplorePackages}
              className="bg-white border-neutral-200 text-brand-ink hover:border-brand-pink hover:text-brand-pink"
            >
              <Button.Text>استكشفي الباقات</Button.Text>
            </Button>
          </div>

          {/* البطاقات الإحصائية الثلاث */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-3">
            {HERO_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.title}
                  className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-black/[0.04] flex items-center gap-3 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-mint/20 text-brand-mint-dark flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-extrabold text-black text-base sm:text-lg leading-tight">
                      {stat.title}
                    </div>
                    <div className="text-xs text-neutral-500 mt-0.5">
                      {stat.subtitle}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* الجانب الأيسر: إطار الصورة مع الشارة السفلية */}
        <div className="lg:col-span-5">
          <div className="relative bg-white p-3 sm:p-4 rounded-[28px] shadow-[0_12px_35px_rgba(0,0,0,0.06)] border border-black/[0.04]">
            <div className="overflow-hidden rounded-[20px] aspect-[4/3]">
              <img
                src={heroChildImg}
                alt="طفلة سعيدة مع صندوق ملابس Rekids"
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>

            {/* الشارة العائمة أسفل الصورة */}
            <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-4 sm:right-6 bg-white px-4 py-2.5 rounded-2xl shadow-md border border-brand-mint/30 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-brand-mint/20 text-brand-mint-dark flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-brand-ink">
                مغسولة ومعقمة بالبخار قبل كل رحلة
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}