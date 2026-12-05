import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  ShieldCheck,
  Tag,
  Calendar,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react';

const SWAP_SIZE_OPTIONS = ['سنتان (92 سم)', '3 سنوات (98 سم)'];

function formatDateArabic(isoDate) {
  if (!isoDate) return '';
  const months = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ];
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return `${day} ${months[monthIdx] || ''} ${year}`;
}

export default function ProductActionModal({
  product,
  onClose,
  onConfirmSwap,
  onConfirmBuy,
  onConfirmRent,
}) {
  // حالة مودل التبديل (A)
  const [selectedSwapSize, setSelectedSwapSize] = useState(
    SWAP_SIZE_OPTIONS[0]
  );

  // حالة مودل البيع (B)
  const [activeThumb, setActiveThumb] = useState(0);

  // حالة مودل الإيجار (C)
  const [startDate, setStartDate] = useState('2026-12-10');
  const [endDate, setEndDate] = useState('2026-12-13');

  useEffect(() => {
    if (!product) return;
    setSelectedSwapSize(
      product.size ? `${product.size} (92 سم)` : SWAP_SIZE_OPTIONS[0]
    );
    setActiveThumb(0);
    setStartDate('2026-12-10');
    setEndDate('2026-12-13');
  }, [product]);

  if (!product) return null;

  // حساب أيام وكلفة الإيجار تلقائياً
  const calculateRentalDays = () => {
    if (!startDate || !endDate) return 1;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffMs = end.getTime() - start.getTime();
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 1;
  };

  const rentalDays = calculateRentalDays();
  const dailyPrice = Number(product.price) || 45;
  const totalRentalCost = rentalDays * dailyPrice;

  const formattedRange = `${
    startDate ? Number(startDate.split('-')[2]) : 10
  } - ${formatDateArabic(endDate)}`;

  const thumbnails = [product.image, product.image, product.image];

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-[30px] max-w-md w-full p-5 sm:p-6 shadow-2xl border border-black/[0.06] space-y-4 relative my-auto"
      >
        {/* الصف العلوي: الشارة + زر الإغلاق */}
        <div className="flex items-center justify-between gap-2">
          {product.type === 'swap' && (
            <span className="inline-flex items-center gap-1.5 bg-[#c9f3e2] text-[#0f5132] px-3.5 py-1.5 rounded-full text-xs font-extrabold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>شهادة تعقيم طبي موثقة</span>
            </span>
          )}

          {product.type === 'buy' && (
            <span className="inline-flex items-center gap-1.5 bg-[#ffe4e8] text-[#b4233c] px-3.5 py-1.5 rounded-full text-xs font-extrabold">
              <Tag className="w-3.5 h-3.5 shrink-0" />
              <span>للبيع - كالجديد</span>
            </span>
          )}

          {product.type === 'rent' && (
            <span className="inline-flex items-center gap-1.5 bg-[#fff1df] text-[#7a4b1e] px-3.5 py-1.5 rounded-full text-xs font-extrabold">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>للإيجار - مناسبات</span>
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* صورة المنتج */}
        <div className="bg-[#f7f4ef] rounded-2xl overflow-hidden h-52 sm:h-56 flex items-center justify-center border border-black/[0.03]">
          <img
            src={thumbnails[activeThumb] || product.image}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* مصغرات الصور في مودل البيع (B) */}
        {product.type === 'buy' && (
          <div className="grid grid-cols-3 gap-2.5">
            {thumbnails.map((imgSrc, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setActiveThumb(index)}
                className={`h-14 rounded-xl overflow-hidden border-2 transition-all bg-[#fff9f2] ${
                  activeThumb === index
                    ? 'border-brand-pink shadow-2xs'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={imgSrc}
                  alt={`${product.title} ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* تفاصيل حسب نوع المودل */}
        {product.type === 'swap' && (
          <div className="space-y-3.5 text-right">
            <div>
              <span className="text-[11px] font-extrabold text-[#198754] block">
                ضمن اشتراكك النشط
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-black mt-0.5">
                {product.title}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 mt-1 leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <label className="block text-xs font-extrabold text-black">
                اختاري المقاس المطلوب:
              </label>
              <div className="flex flex-wrap gap-2">
                {SWAP_SIZE_OPTIONS.map((sz) => {
                  const isSelected = selectedSwapSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSwapSize(sz)}
                      className={`px-3.5 py-2 rounded-full text-xs font-extrabold border transition-colors ${
                        isSelected
                          ? 'bg-brand-pink text-white border-brand-pink'
                          : 'bg-[#fff9f2] text-neutral-700 border-neutral-200 hover:border-brand-pink'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onConfirmSwap?.(product, selectedSwapSize);
                onClose();
              }}
              className="w-full py-3.5 px-5 rounded-full bg-brand-mint hover:bg-brand-mint-dark text-black font-extrabold text-sm sm:text-base shadow-md shadow-brand-mint/25 flex items-center justify-center gap-2 transition-all mt-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>تأكيد طلب التبديل</span>
            </button>
          </div>
        )}

        {product.type === 'buy' && (
          <div className="space-y-3.5 text-right">
            <div>
              <span className="text-[11px] font-extrabold text-brand-pink block">
                شراء مباشر
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-black mt-0.5">
                {product.title}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 mt-1 leading-relaxed">
                قطن طبيعي ناعم، المقاس: {product.size || '4 سنوات'}. معقم بالبخار
                ومفحوص الجودة.
              </p>
            </div>

            <div className="flex items-baseline gap-2.5 pt-1">
              <span className="text-2xl font-extrabold text-black">
                {product.price} {product.currency || 'ل.س'}
              </span>
              {product.oldPrice && (
                <span className="text-sm font-bold text-neutral-400 line-through">
                  {product.oldPrice} {product.currency || 'ل.س'}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onConfirmBuy?.(product);
                onClose();
              }}
              className="w-full py-3.5 px-5 rounded-full bg-brand-pink hover:bg-brand-pink-dark text-white font-extrabold text-sm sm:text-base shadow-md shadow-brand-pink/25 flex items-center justify-center gap-2 transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>إضافة إلى السلة</span>
            </button>
          </div>
        )}

        {product.type === 'rent' && (
          <div className="space-y-3.5 text-right">
            <div>
              <span className="text-[11px] font-extrabold text-neutral-500 block">
                حجز حسب المدة
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-black mt-0.5">
                {product.title}
              </h3>
            </div>

            {/* حقول تاريخ الاستلام وتاريخ الإرجاع */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">
                  تاريخ الاستلام
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartDate(nextStart);
                    if (endDate && nextStart > endDate) {
                      setEndDate(nextStart);
                    }
                  }}
                  className="w-full rounded-xl border border-neutral-200 bg-[#fff9f2] px-3 py-2 text-xs font-bold text-black focus:bg-white focus:outline-none focus:border-brand-pink"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-black mb-1">
                  تاريخ الإرجاع
                </label>
                <input
                  type="date"
                  min={startDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-[#fff9f2] px-3 py-2 text-xs font-bold text-black focus:bg-white focus:outline-none focus:border-brand-pink"
                />
              </div>
            </div>

            {/* ملخص التكلفة */}
            <div className="bg-[#fff9f2] rounded-2xl px-4 py-3 flex items-center justify-between border border-black/[0.04]">
              <span className="text-xs font-bold text-neutral-600">
                الإجمالي ({rentalDays} {rentalDays === 1 ? 'يوم' : 'أيام'} ×{' '}
                {dailyPrice} ل.س)
              </span>
              <span className="text-lg font-extrabold text-black">
                {totalRentalCost} ل.س
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                onConfirmRent?.(product, {
                  startDate,
                  endDate,
                  days: rentalDays,
                  totalCost: totalRentalCost,
                  formattedRange,
                });
                onClose();
              }}
              className="w-full py-3.5 px-5 rounded-full bg-brand-pink hover:bg-brand-pink-dark text-white font-extrabold text-sm sm:text-base shadow-md shadow-brand-pink/25 flex items-center justify-center gap-2 transition-all"
            >
              <Calendar className="w-4 h-4" />
              <span>تأكيد حجز الإيجار</span>
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}