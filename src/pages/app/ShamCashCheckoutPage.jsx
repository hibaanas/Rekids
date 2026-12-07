import React, { useState, useRef } from 'react';
import {
  ArrowRight,
  Copy,
  Check,
  UploadCloud,
  FileCheck2,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  X,
} from 'lucide-react';
import patternBg from '../../assets/images/auth-bg.jpg';
import logoImg from '../../assets/images/logo.svg';
import shamCashQrImg from '../../assets/images/sham-cash-qr.png';

const SHAM_CASH_ACCOUNT_ID = 'REKIDS-SY-2026-8841';
const SHAM_CASH_ACCOUNT_NAME = 'منصة Rekids لملابس الأطفال';

export default function ShamCashCheckoutPage({
  checkoutData,
  onBack,
  onSuccessComplete,
}) {
  const [copied, setCopied] = useState(false);
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [qrImgFailed, setQrImgFailed] = useState(false);

  const fileInputRef = useRef(null);

  const safeData =
    checkoutData && typeof checkoutData === 'object' ? checkoutData : {};
  const totalAmount = Number(safeData.total) || 0;
  const orderTitle =
    safeData.title ||
    (safeData.type === 'plan'
      ? 'اشتراك باقة شهرية'
      : 'طلب شراء وإيجار من المتجر');

  const handleCopyAccount = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(SHAM_CASH_ACCOUNT_ID).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleReceiptChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setReceiptFile(file);

    if (file.type && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setReceiptPreview(url);
    } else {
      setReceiptPreview('');
    }
  };

  const handleConfirmPayment = (e) => {
    e.preventDefault();
    if (!receiptFile) {
      setErrorMsg('يرجى إرفاق صورة أو ملف وصل الدفع من شام كاش أولاً.');
      return;
    }
    setIsSubmitted(true);
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#fff4e6] text-brand-ink relative overflow-x-hidden bg-cover bg-center bg-fixed"
      style={{
        backgroundImage: `url(${patternBg})`,
      }}
    >
      {/* طبقة تفتيح خفيفة مثل واجهة تسجيل الدخول لإبراز البطاقات */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#fff4e6]/70 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        {/* الشريط العلوي منسجم مع خلفية تسجيل الدخول */}
        <div className="flex items-center justify-between bg-[#fff9f2]/90 backdrop-blur-md rounded-2xl px-4 sm:px-6 py-3 shadow-sm border border-white/80">
          <img
            src={logoImg}
            alt="Rekids"
            className="h-10 sm:h-11 w-auto object-contain"
          />

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold bg-white hover:bg-[#ffe4e8] text-brand-ink shadow-2xs border border-black/[0.05] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للمتجر</span>
          </button>
        </div>

        {isSubmitted ? (
          <div className="bg-white/95 backdrop-blur-md rounded-[30px] p-8 sm:p-12 shadow-xl border border-white text-center space-y-5 max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-[#c9f3e2] text-[#0f5132] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-black">
                تم استلام وصل الدفع بنجاح!
              </h1>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                شكراً لكِ! وصلنا إشعار التحويل عبر <strong>شام كاش</strong> بقيمة{' '}
                <strong>{totalAmount.toLocaleString()} ل.س</strong>. سيقوم فريقنا
                بتأكيد العملية وتفعيل طلبك خلال دقائق.
              </p>
            </div>

            <div className="bg-[#fff9f2] rounded-2xl p-4 text-xs font-bold text-neutral-600 border border-black/[0.04]">
              ملف الوصل المرفق:{' '}
              <span className="text-black">{receiptFile?.name}</span>
            </div>

            <button
              type="button"
              onClick={onSuccessComplete}
              className="w-full py-3.5 px-6 rounded-full bg-brand-pink hover:bg-brand-pink-dark text-white font-extrabold text-sm sm:text-base shadow-md shadow-brand-pink/25 transition-all"
            >
              العودة إلى المتجر
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* العمود الأيمن: بيانات حساب شام كاش وصورة الباركود */}
            <section className="lg:col-span-6 bg-white/95 backdrop-blur-md rounded-[28px] p-5 sm:p-7 shadow-[0_12px_34px_rgba(0,0,0,0.06)] border border-white space-y-5 text-right">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3.5">
                <div>
                  <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-extrabold bg-[#c9f3e2] text-[#0f5132] mb-1">
                    الدفع الإلكتروني المعتمد
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-black">
                    التحويل عبر شام كاش
                  </h1>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-[#fff4e6] text-brand-pink flex items-center justify-center shrink-0">
                  <QrCode className="w-6 h-6" />
                </div>
              </div>

              {/* ملخص المبلغ المطلوب */}
              <div className="bg-[#fff9f2] rounded-2xl p-4 border border-black/[0.04] space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-neutral-500">
                  <span>الطلب:</span>
                  <span className="text-black">{orderTitle}</span>
                </div>
                {safeData.details && (
                  <p className="text-[11px] text-neutral-500">
                    {safeData.details}
                  </p>
                )}
                <div className="pt-2 border-t border-black/[0.05] flex items-center justify-between">
                  <span className="text-sm font-extrabold text-black">
                    المبلغ المطلوب تحويله:
                  </span>
                  <span className="text-xl font-extrabold text-brand-pink">
                    {totalAmount.toLocaleString()} ل.س
                  </span>
                </div>
              </div>

              {/* بطاقة حساب شام كاش مع تكبير وتركيز مربع الباركود فقط */}
              <div className="rounded-3xl bg-gradient-to-br from-[#fff9f2] to-[#ffe4e8]/50 border border-brand-pink/25 p-5 space-y-4 text-center">
                <div className="w-52 h-52 sm:w-56 sm:h-56 mx-auto rounded-2xl bg-white p-2 shadow-sm border border-black/[0.06] flex items-center justify-center overflow-hidden">
                  {!qrImgFailed && shamCashQrImg ? (
                    <img
                      src={shamCashQrImg}
                      alt="باركود حساب شام كاش - Rekids"
                      onError={() => setQrImgFailed(true)}
                      className="w-full h-full object-cover object-center scale-[1.52] rounded-xl"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1">
                      <QrCode className="w-28 h-28 text-brand-ink stroke-[1.6]" />
                      <span className="text-[10px] font-extrabold text-[#157347]">
                        Sham Cash QR
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-bold text-neutral-500">
                    اسم الحساب المستلم
                  </p>
                  <p className="text-sm font-extrabold text-black">
                    {SHAM_CASH_ACCOUNT_NAME}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-3 border border-black/[0.06] flex items-center justify-between gap-2">
                  <span
                    dir="ltr"
                    className="text-xs sm:text-sm font-extrabold text-black tracking-wide"
                  >
                    {SHAM_CASH_ACCOUNT_ID}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-[#c9f3e2] text-[#0f5132] hover:bg-[#b5ebd5] transition-colors shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ المعرّف</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-bold text-neutral-500">
                <ShieldCheck className="w-4 h-4 text-[#157347] shrink-0" />
                <span>
                  يرجى التأكد من تحويل المبلغ الكامل ثم إرفاق لقطة شاشة أو ملف
                  وصل التحويل في النموذج المجاور.
                </span>
              </div>
            </section>

            {/* العمود الأيسر: رفع وصل الدفع وتأكيد الطلب */}
            <section className="lg:col-span-6 bg-white/95 backdrop-blur-md rounded-[28px] p-5 sm:p-7 shadow-[0_12px_34px_rgba(0,0,0,0.06)] border border-white space-y-5 text-right">
              <div className="border-b border-neutral-100 pb-3.5">
                <h2 className="text-lg sm:text-xl font-extrabold text-black">
                  تأكيد الدفع وإرفاق الوصل
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  ارفعي صورة إيصال التحويل من تطبيق شام كاش لإتمام العملية
                </p>
              </div>

              <form onSubmit={handleConfirmPayment} className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-black mb-1.5">
                    ملف وصل الدفع (شام كاش){' '}
                    <span className="text-brand-pink">*</span>
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleReceiptChange}
                    className="hidden"
                  />

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer rounded-2xl border-2 border-dashed border-brand-mint/80 bg-[#fff9f2] hover:bg-[#fff2e0] transition-colors p-6 text-center space-y-2"
                  >
                    {receiptFile ? (
                      <div className="space-y-2.5">
                        {receiptPreview ? (
                          <img
                            src={receiptPreview}
                            alt="معاينة وصل الدفع"
                            className="max-h-36 mx-auto rounded-xl object-contain border border-black/[0.06]"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-[#c9f3e2] text-[#0f5132] flex items-center justify-center mx-auto">
                            <FileCheck2 className="w-6 h-6" />
                          </div>
                        )}
                        <p className="text-xs font-extrabold text-black truncate">
                          {receiptFile.name}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setReceiptFile(null);
                            setReceiptPreview('');
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-red-500 hover:underline"
                        >
                          <X className="w-3 h-3" />
                          <span>إزالة الملف</span>
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-2xl bg-[#c9f3e2] text-[#0f5132] flex items-center justify-center mx-auto">
                          <UploadCloud className="w-6 h-6" />
                        </div>
                        <p className="text-xs sm:text-sm font-extrabold text-black">
                          اضغطي لرفع صورة أو ملف وصل الدفع
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          يدعم صيغ PNG, JPG, PDF
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-black mb-1.5">
                    رقم عملية التحويل (اختياري)
                  </label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="مثال: 9482710"
                    className="w-full rounded-2xl bg-[#fff9f2] border border-neutral-200 px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-bold text-[#b4233c] bg-[#ffe4e8] px-3.5 py-2.5 rounded-xl">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-full bg-brand-pink hover:bg-brand-pink-dark text-white font-extrabold text-sm sm:text-base shadow-md shadow-brand-pink/25 transition-all"
                >
                  تأكيد الدفع وإرسال الوصل
                </button>
              </form>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}