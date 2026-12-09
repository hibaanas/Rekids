import React, { useState, useRef } from 'react';
import {
  CloudUpload,
  Send,
  Coins,
  CheckCircle2,
  X,
  ImagePlus,
} from 'lucide-react';
import patternBg from '../../assets/images/auth-bg.jpg';
import dressMintImg from '../../assets/images/products/dress-mint.jpg';
import jacketPinkImg from '../../assets/images/products/jacket-pink.jpg';
import suitBeigeImg from '../../assets/images/products/suit-beige.jpg';
import StoreNavbar from '../../components/store/StoreNavbar';
import { createParentProduct } from '../../services/adminAndProductsService';
import { useUserPoints } from '../../hooks/useProfileAndChildren';

const INITIAL_SUBMISSIONS = [
  {
    id: 'sub-1',
    title: 'فستان صيفي نعناعي',
    subtitle: 'سنتان • التقدير: 50 نقطة',
    status: 'pending', // 'pending' | 'approved' | 'rejected'
    statusLabel: 'قيد المراجعة',
    image: dressMintImg,
  },
  {
    id: 'sub-2',
    title: 'جاكيت قطني - وردي',
    subtitle: 'أُضيف +65 نقطة لرصيدك',
    status: 'approved',
    statusLabel: 'مقبول - أُضيف الرصيد',
    image: jacketPinkImg,
  },
  {
    id: 'sub-3',
    title: 'طقم كتان كلاسيكي',
    subtitle: 'السبب: وجود بقعة غير قابلة للإزالة',
    status: 'rejected',
    statusLabel: 'مرفوض',
    image: suitBeigeImg,
  },
];

export default function SellForCreditsPage({
  points = 120,
  cartCount = 0,
  swapsCount = 0,
  onOpenCart,
  onOpenSwaps,
  onOpenProfile,
  onGoHome,
  onGoStore,
}) {
  const [submissions, setSubmissions] = useState(INITIAL_SUBMISSIONS);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sizeAge, setSizeAge] = useState('');
  const [condition, setCondition] = useState('');
  const [uploadedPreviews, setUploadedPreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const livePoints = useUserPoints();
  const fileInputRef = useRef(null);
  const estimatedPoints = 50;

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    if (files.length === 0) return;

    const urls = files.map((file) => URL.createObjectURL(file));
    setUploadedPreviews((prev) => [...prev, ...urls].slice(0, 4));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    if (!title.trim()) {
      showToast('يرجى إدخال اسم القطعة أولاً.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createParentProduct({
        name: title.trim(),
        description:
          `${description.trim()}${
            condition.trim() ? ` - الحالة: ${condition.trim()}` : ''
          }` || 'قطعة بحالة ممتازة',
        size: sizeAge.trim() || '4Y',
        price: Number(estimatedPoints),
        categoryId: 1,
      });

      const newEntry = {
        id: created?.productId || created?.id || `sub-${Date.now()}`,
        title: title.trim(),
        subtitle: `${sizeAge.trim() || 'مقاس متنوع'} • التقدير: ${estimatedPoints} نقطة`,
        status: 'pending',
        statusLabel: 'قيد المراجعة',
        image: uploadedPreviews[0] || dressMintImg,
      };

      setSubmissions((prev) => [newEntry, ...prev]);
      setTitle('');
      setDescription('');
      setSizeAge('');
      setCondition('');
      setUploadedPreviews([]);
      showToast('تم إرسال طلبك إلى السيرفر بنجاح وبانتظار مراجعة الأدمن!');
    } catch (err) {
      showToast(err?.message || 'تعذّر إرسال الطلب إلى السيرفر.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-brand-cream text-brand-ink relative">
      {/* خلفية مكررة بشفافية خفيفة */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 z-0 opacity-10 overflow-hidden"
        style={{
          backgroundImage: `url(${patternBg})`,
          backgroundRepeat: 'repeat-y',
          backgroundSize: '100% auto',
          backgroundPosition: 'top center',
        }}
      />

      <div className="relative z-10">
        <StoreNavbar
          activeNav="sell"
          points={points}
          cartCount={cartCount}
          swapsCount={swapsCount}
          onOpenCart={onOpenCart}
          onOpenSwaps={onOpenSwaps}
          onGoHome={onGoHome}
          onGoStore={onGoStore}
          onGoSell={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          onOpenProfileNotice={onOpenProfile}
        />

        <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16 space-y-8">
          {/* ترويسة الصفحة */}
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-black leading-[1.35]">
              أرسلي ملابس طفلك التي لم تعد تناسبه واكسبي رصيداً
            </h1>
            <p className="text-neutral-500 text-xs sm:text-sm leading-[1.8]">
              بعد مراجعة الجودة والتعقيم، نضيف نقاط الرصيد إلى حسابك فوراً
              لتستخدميها في المتجر أو الاشتراكات.
            </p>
          </div>

          {/* الشبكة */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* بطاقة تفاصيل القطعة / إضافة قطعة جديدة */}
            <section className="lg:col-span-7 bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-5">
              <h2 className="text-lg sm:text-xl font-extrabold text-black text-right">
                <span className="hidden sm:inline">تفاصيل القطعة</span>
                <span className="sm:hidden">إضافة قطعة جديدة</span>
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4 text-right">
                {/* منطقة رفع الصور */}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFilesChange}
                    className="hidden"
                  />

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer rounded-2xl border-2 border-dashed border-brand-mint/70 bg-[#fff9f2] hover:bg-[#fff3e4] transition-colors p-6 sm:p-7 text-center space-y-2"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-brand-mint/20 text-brand-mint-dark flex items-center justify-center mx-auto">
                      <CloudUpload className="w-6 h-6" />
                    </div>
                    <p className="text-xs sm:text-sm font-extrabold text-black">
                      اسحبي صور القطعة هنا أو اضغطي للرفع
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      يفضّل رفع صورة واضحة في إضاءة طبيعية (بحد أقصى 4 صور)
                    </p>
                  </div>

                  {/* معاينة الصور المرفوعة */}
                  {uploadedPreviews.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2.5 mt-3">
                      {uploadedPreviews.map((src, i) => (
                        <div
                          key={i}
                          className="relative w-16 h-16 rounded-xl overflow-hidden border border-neutral-200"
                        >
                          <img
                            src={src}
                            alt={`معاينة ${i + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setUploadedPreviews((prev) =>
                                prev.filter((_, idx) => idx !== i)
                              )
                            }
                            className="absolute top-1 left-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      {uploadedPreviews.length < 4 && (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-16 h-16 rounded-xl border border-dashed border-neutral-300 text-neutral-400 hover:text-brand-pink hover:border-brand-pink flex items-center justify-center"
                        >
                          <ImagePlus className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* اسم المنتج */}
                <div>
                  <label className="block text-xs font-extrabold text-black mb-1.5">
                    اسم المنتج
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="مثال: فستان قطني صيفي أزرق"
                    className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-brand-pink transition-colors"
                  />
                </div>

                {/* الوصف */}
                <div>
                  <label className="block text-xs font-extrabold text-black mb-1.5">
                    الوصف
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="اذكري الماركة، نوع القماش، وأي ملاحظات حول الاستخدام..."
                    className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-brand-pink transition-colors resize-none"
                  />
                </div>

                {/* القياس / العمر + حالة القطعة */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-extrabold text-black mb-1.5">
                      القياس / العمر
                    </label>
                    <input
                      type="text"
                      value={sizeAge}
                      onChange={(e) => setSizeAge(e.target.value)}
                      placeholder="مثال: سنتان"
                      className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-brand-pink transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-black mb-1.5">
                      حالة القطعة
                    </label>
                    <input
                      type="text"
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      placeholder="مثال: ممتاز كالجديد"
                      className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-brand-pink transition-colors"
                    />
                  </div>
                </div>

                {/* شريط الرصيد التقديري */}
                <div className="rounded-2xl bg-[#c9f3e2] border border-[#8ce0bf] px-4 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#0f5132]">
                    <Coins className="w-4 h-4 text-[#157347] shrink-0" />
                    <span>الرصيد التقديري عند القبول:</span>
                  </div>
                  <span className="text-sm sm:text-base font-extrabold text-[#0f5132]">
                    +{estimatedPoints} نقطة
                  </span>
                </div>

                {/* زر إرسال الطلب */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-5 rounded-full bg-brand-pink hover:bg-brand-pink-dark disabled:opacity-60 text-white font-extrabold text-sm sm:text-base shadow-md shadow-brand-pink/25 flex items-center justify-center gap-2 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {isSubmitting ? 'جاري الإرسال...' : 'إرسال الطلب للمراجعة'}
                  </span>
                </button>
              </form>
            </section>

            {/* بطاقة حالة طلباتك السابقة */}
            <section className="lg:col-span-5 bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-extrabold text-black">
                  حالة طلباتك السابقة
                </h2>
                <span className="text-xs font-bold text-neutral-400">
                  {submissions.length} طلبات
                </span>
              </div>

              <div className="space-y-3">
                {submissions.map((item) => {
                  const badgeStyle =
                    item.status === 'approved'
                      ? 'bg-[#c9f3e2] text-[#0f5132]'
                      : item.status === 'rejected'
                      ? 'bg-[#ffe4e8] text-[#b4233c]'
                      : 'bg-[#efe9e1] text-neutral-700';

                  return (
                    <div
                      key={item.id}
                      className="bg-[#fff9f2] rounded-2xl p-3.5 border border-black/[0.04] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-white overflow-hidden shrink-0 border border-black/[0.04]">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="min-w-0 text-right">
                          <h3 className="text-xs sm:text-sm font-extrabold text-black truncate">
                            {item.title}
                          </h3>
                          <p className="text-[11px] font-semibold text-neutral-500 mt-0.5 truncate">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-extrabold shrink-0 ${badgeStyle}`}
                      >
                        {item.statusLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </main>

        {toastMessage && (
          <div className="fixed bottom-5 left-5 z-50 bg-white border border-brand-mint/40 shadow-lg rounded-2xl px-4 py-3 flex items-center gap-2.5 max-w-sm">
            <CheckCircle2 className="w-5 h-5 text-brand-mint-dark shrink-0" />
            <p className="text-xs sm:text-sm font-bold text-brand-ink flex-1 leading-relaxed">
              {toastMessage}
            </p>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="إغلاق"
              className="text-neutral-400 hover:text-brand-ink"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}