import React from 'react';
import {
  Sparkles,
  Frown,
  XCircle,
  RefreshCw,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import Button from '../common/Button';

const PROBLEMS = [
  'ملابس جديدة تُرتدى لأسابيع قليلة ثم تصبح ضيقة على طفلك.',
  'تكاليف متكررة كل موسم ترهق ميزانية الأسرة.',
  'تكدس الحقائب والقطع غير المستخدمة في خزانة المنزل.',
];

const SOLUTIONS = [
  'صندوق متكامل يناسب عمر طفلك ومقاسه في كل مرحلة نمو.',
  'تبديل مجاني وسريع للمقاس بمجرد أن يكبر طفلك بضغطة زر.',
  'إعادة استخدام ذكية تحافظ على البيئة وتوفر حتى 65% من مصاريفك.',
];

export default function ProblemSolutionSection({ onStartSmartSwap }) {
  return (
    <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
      {/* ترويسة القسم */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 bg-brand-pink/15 text-brand-pink-dark px-3.5 py-1 rounded-full text-xs font-bold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>المشكلة والحل الذكي</span>
        </div>

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-black mb-3">
          وداعاً لتكديس الملابس الصغيرة
        </h2>
        <p className="text-neutral-500 text-sm sm:text-base">
          صممنا تجربة «ريكيدس» لتمنحك راحة البال وتبدل روتين شراء ملابس الأطفال للأبد.
        </p>
      </div>

      {/* البطاقتان المتقابلتان */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* البطاقة اليمنى: التحدي اليومي */}
        <div className="bg-white/95 backdrop-blur-sm rounded-[26px] p-6 sm:p-8 shadow-[0_6px_25px_rgba(0,0,0,0.03)] border border-neutral-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-brand-pink flex items-center justify-center shrink-0">
                <Frown className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold text-neutral-400 block">
                  التحدي اليومي
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-black">
                  ملابس تصغر بسرعة وتكلف الكثير
                </h3>
              </div>
            </div>

            <ul className="space-y-4">
              {PROBLEMS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-neutral-600 text-sm sm:text-base">
                  <XCircle className="w-5 h-5 text-brand-pink shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* البطاقة اليسرى: الحل مع ما كبرت */}
        <div className="bg-gradient-to-br from-[#aef0d9] via-[#9cebd0] to-[#8ae4c5] rounded-[26px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(102,205,170,0.22)] border border-brand-mint/40 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-white/80 text-brand-mint-dark flex items-center justify-center shrink-0 shadow-xs">
                <RefreshCw className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold text-brand-ink/75 block">
             الحل مع ريكيدس
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-black">
                  اشتراك شهري وتبديل بضغطة زر
                </h3>
              </div>
            </div>

            <ul className="space-y-4 mb-7">
              {SOLUTIONS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-brand-ink font-medium text-sm sm:text-base">
                  <CheckCircle2 className="w-5 h-5 text-brand-mint-dark shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-center sm:text-right">
            <Button
              variant="pink"
              size="md"
              onClick={onStartSmartSwap}
              className="shadow-md shadow-brand-pink/20 px-7"
            >
              <Button.Text>ابدئي التبديل الذكي الآن</Button.Text>
              <Button.Icon position="end">
                <ArrowLeft className="w-4 h-4" />
              </Button.Icon>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}