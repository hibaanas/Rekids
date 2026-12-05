import React from 'react';
import { Repeat, X, CheckCircle2, Trash2, Package } from 'lucide-react';

export default function MySwapsDrawer({
  isOpen,
  onClose,
  swaps = [],
  onRemoveSwap,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[1px] flex justify-end"
      onClick={onClose}
    >
      <aside
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[400px] bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden"
      >
        {/* ترويسة تبديلاتي */}
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-mint/20 text-brand-mint-dark flex items-center justify-center">
              <Repeat className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-black">
                تبديلاتي ({swaps.length})
              </h2>
              <p className="text-[11px] text-neutral-500">
                الصناديق المطلوبة ضمن اشتراكك النشط
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* قائمة التبديلات */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-white">
          {swaps.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-brand-cream text-brand-mint-dark flex items-center justify-center">
                <Package className="w-7 h-7" />
              </div>
              <p className="font-extrabold text-base text-black">
                لا توجد طلبات تبديل حالياً
              </p>
              <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
                اختاري أي صندوق من قسم «بوكسات التبديل» وحددي المقاس ليظهر هنا
                ضمن اشتراكك.
              </p>
            </div>
          ) : (
            swaps.map((swap) => (
              <div
                key={swap.swapOrderId}
                className="bg-[#fff9f2] rounded-[22px] p-3.5 border border-black/[0.04] flex items-center gap-3"
              >
                <div className="w-16 h-16 rounded-2xl bg-white overflow-hidden shrink-0 border border-black/[0.04]">
                  <img
                    src={swap.image}
                    alt={swap.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 text-right space-y-1">
                  <h3 className="text-xs sm:text-sm font-extrabold text-black truncate">
                    {swap.title}
                  </h3>
                  <p className="text-[11px] font-semibold text-neutral-600">
                    المقاس المطلوب: <strong>{swap.selectedSize}</strong>
                  </p>
                  <div className="inline-flex items-center gap-1 bg-[#d8f5ea] text-[#136f4b] px-2.5 py-0.5 rounded-full text-[10px] font-extrabold">
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    <span>مؤكد ضمن الباقة • قيد التجهيز</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveSwap?.(swap.swapOrderId)}
                  aria-label="إلغاء التبديل"
                  className="w-8 h-8 rounded-xl bg-white border border-red-100 text-red-500 hover:bg-red-50 flex items-center justify-center shrink-0 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* تذييل */}
        <div className="p-4 bg-[#fff9f2] border-t border-black/[0.05] text-center">
          <p className="text-xs font-bold text-neutral-600">
            جميع صناديق التبديل مشمولة في اشتراكك الشهري مع تعقيم طبي موثق 100%
          </p>
        </div>
      </aside>
    </div>
  );
}