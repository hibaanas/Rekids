import React, { useState, useEffect } from 'react';
import { CheckCircle2, ShieldCheck, Sparkles, X } from 'lucide-react';
import Button from '../common/Button';
import { SUBSCRIPTION_PLANS } from '../../data/productsData';
import {
  getActiveSubscriptionPlans,
  createSubscription,
  getUserToken,
} from '../../services/ordersAndSubscriptionsService';

function resolveNumericPlanId(plan, fallbackIndex = 0) {
  const candidates = [
    plan?.rawId,
    plan?.subscriptionPlanId,
    plan?.planId,
    plan?.id,
  ];

  for (const val of candidates) {
    if (typeof val === 'number' && Number.isInteger(val) && val > 0) {
      return val;
    }
    if (typeof val === 'string' && /^\d+$/.test(val.trim())) {
      const parsed = Number(val.trim());
      if (parsed > 0) return parsed;
    }
  }

  return fallbackIndex + 1;
}

function normalizePlans(apiPlans) {
  if (!Array.isArray(apiPlans) || apiPlans.length === 0) {
    return SUBSCRIPTION_PLANS.map((plan, idx) => ({
      ...plan,
      rawId: resolveNumericPlanId(plan, idx),
    }));
  }

  return apiPlans.map((plan, idx) => {
    const fallback = SUBSCRIPTION_PLANS[idx % SUBSCRIPTION_PLANS.length];
    const numericId = resolveNumericPlanId(plan, idx);
    const price = plan.monthlyPrice ?? plan.price ?? fallback.price;
    return {
      ...fallback,
      id: numericId,
      rawId: numericId,
      name: plan.name || fallback.name,
      description: plan.description || fallback.description,
      price,
      currency: plan.currency || 'ل.س',
      period: plan.period || 'شهر',
      isActive: plan.isActive !== undefined ? plan.isActive : true,
    };
  });
}

async function fetchUserChildrenSafe() {
  const token = getUserToken();
  const headers = {
    'ngrok-skip-browser-warning': 'true',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  for (const endpoint of ['/api/children', '/api/users/me/children']) {
    try {
      const res = await fetch(endpoint, { headers });
      if (!res.ok) continue;
      const data = await res.json().catch(() => null);
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.data)) return data.data;
      if (Array.isArray(data?.items)) return data.items;
    } catch {
      // نكمل المحاولة التالية
    }
  }
  return [];
}

export default function SubscriptionPlansSection({
  onSelectPlan,
  onSubscribed,
  onNotify,
}) {
  const [plans, setPlans] = useState(() =>
    SUBSCRIPTION_PLANS.map((plan, idx) => ({
      ...plan,
      rawId: resolveNumericPlanId(plan, idx),
    }))
  );
  const [childrenList, setChildrenList] = useState([]);
  const [selectedPlanForSub, setSelectedPlanForSub] = useState(null);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [remotePlans, remoteChildren] = await Promise.all([
          getActiveSubscriptionPlans().catch(() => null),
          fetchUserChildrenSafe(),
        ]);
        if (!mounted) return;
        if (Array.isArray(remotePlans) && remotePlans.length > 0) {
          setPlans(normalizePlans(remotePlans));
        }
        setChildrenList(remoteChildren);
      } catch {
        // نبقي على القيم الافتراضية
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const openSubscribeModal = (plan) => {
    const defaultChild =
      childrenList[0]?.id ?? childrenList[0]?.childId ?? '';
    setSelectedChildId(defaultChild ? String(defaultChild) : '');
    setSelectedPlanForSub(plan);
  };

  const handleConfirmSubscription = async (e) => {
    e.preventDefault();
    if (!selectedPlanForSub) return;

    if (!selectedChildId) {
      onNotify?.('يرجى اختيار طفل أولاً لإتمام الاشتراك.');
      return;
    }

    setIsSubscribing(true);
    try {
      const planIndex = plans.findIndex((p) => p.id === selectedPlanForSub.id);
      const numericPlanId = resolveNumericPlanId(
        selectedPlanForSub,
        planIndex >= 0 ? planIndex : 0
      );

      const res = await createSubscription({
        childId: Number(selectedChildId),
        subscriptionPlanId: numericPlanId,
      });

      const chosenPlan = selectedPlanForSub;
      setSelectedPlanForSub(null);
      onNotify?.(
        res?.message ||
          `تم تفعيل اشتراك «${chosenPlan.name}» لمدة 30 يوماً بنجاح!`
      );
      onSubscribed?.(res);
      onSelectPlan?.(chosenPlan);
    } catch (err) {
      onNotify?.(err?.message || 'تعذّر إنشاء الاشتراك حالياً.');
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <section
      id="subscription-plans"
      className="mt-14 pt-10 border-t border-black/[0.06]"
    >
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan) => {
          const isFeatured = plan.featured;

          return (
            <div
              key={plan.id}
              className={`${plan.mobileOrderClass || ''} rounded-[28px] p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 ${
                isFeatured
                  ? 'bg-gradient-to-br from-[#aef0d9] via-[#9be8ce] to-[#87e0c2] shadow-[0_10px_30px_rgba(102,205,170,0.22)] border border-brand-mint/50'
                  : 'bg-white/95 shadow-[0_6px_24px_rgba(0,0,0,0.03)] border border-black/[0.04]'
              }`}
            >
              <div>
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
                    {plan.badge || 'شهري'}
                  </span>
                </div>

                <div className="flex items-baseline gap-1.5 my-4">
                  <span className="text-3xl sm:text-4xl font-extrabold text-black">
                    {Number(plan.price || 0).toLocaleString()}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-neutral-600">
                    {plan.currency || 'ل.س'} / {plan.period || 'شهر'}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-neutral-600 leading-[1.8] mb-5">
                  {plan.description}
                </p>

                <ul className="space-y-3 mb-7">
                  {(plan.features || []).map((feature) => (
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

              {isFeatured ? (
                <Button
                  variant="pink"
                  size="md"
                  fullWidth
                  onClick={() => openSubscribeModal(plan)}
                  className="shadow-md shadow-brand-pink/20"
                >
                  <Button.Text>اشترك الآن</Button.Text>
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  onClick={() => openSubscribeModal(plan)}
                  className="bg-white border-neutral-200 text-brand-ink hover:border-brand-pink hover:text-brand-pink"
                >
                  <Button.Text>اشترك الآن</Button.Text>
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {selectedPlanForSub && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            dir="rtl"
            className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl border border-black/[0.06] space-y-5 text-right"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-pink" />
                <h3 className="text-lg font-extrabold text-black">
                  تأكيد الاشتراك في الباقة
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlanForSub(null)}
                className="w-8 h-8 rounded-full bg-[#fff4e6] flex items-center justify-center text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#fff9f2] rounded-2xl p-4 border border-black/[0.04] space-y-1">
              <p className="text-sm font-extrabold text-black">
                {selectedPlanForSub.name}
              </p>
              <p className="text-xs font-bold text-brand-pink">
                {Number(selectedPlanForSub.price || 0).toLocaleString()}{' '}
                {selectedPlanForSub.currency || 'ل.س'} / مدة الاشتراك 30 يوماً
              </p>
            </div>

            <form onSubmit={handleConfirmSubscription} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-black mb-1.5">
                  اختاري الطفل المشترك *
                </label>
                {childrenList.length > 0 ? (
                  <select
                    required
                    value={selectedChildId}
                    onChange={(e) => setSelectedChildId(e.target.value)}
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                  >
                    <option value="">اختر الطفل...</option>
                    {childrenList.map((child) => {
                      const cid = child.id ?? child.childId;
                      return (
                        <option key={cid} value={cid}>
                          {child.name || child.fullName || `طفل #${cid}`}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <p className="text-xs text-[#b4233c] bg-[#ffe4e8] rounded-xl p-3 font-bold">
                    لا يوجد أطفال مسجلون بعد. يرجى إضافة طفل من الملف الشخصي
                    أولاً.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedPlanForSub(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-neutral-100 text-neutral-600"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSubscribing || childrenList.length === 0}
                  className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-brand-pink hover:bg-brand-pink-dark disabled:opacity-50 text-white"
                >
                  {isSubscribing ? 'جاري التفعيل...' : 'تأكيد الاشتراك'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}