import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Pencil,
  Lock,
  Save,
  X,
  Package,
  RefreshCw,
  Ban,
  Eye,
} from 'lucide-react';
import patternBg from '../../assets/images/auth-bg.jpg';
import StoreNavbar from '../../components/store/StoreNavbar';
import ChildrenSection from '../../components/profile/ChildrenSection';
import Button from '../../components/common/Button';
import {
  useCurrentUser,
  useUpdateProfile,
  useChangePassword,
} from '../../hooks/useProfileAndChildren';
import {
  getMySubscriptions,
  cancelSubscriptionRenewal,
  getMyOrders,
  getOrderById,
} from '../../services/ordersAndSubscriptionsService';
import { useUserPoints } from '../../hooks/useProfileAndChildren';
export default function ProfilePage({
  onBackToStore,
  onGoHome,
  onGoSell,
  cartCount = 0,
  swapsCount = 0,
}) {
  const {
    data: profile,
    isLoading,
    isError,
    error,
    refetch,
  } = useCurrentUser();

  const livePoints = useUserPoints();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phoneNumber: '',
    address: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
  });

  // الاشتراكات والطلبات الحقيقية من الـ API
  const [subscriptions, setSubscriptions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoadingActivity, setIsLoadingActivity] = useState(false);
  const [cancelingSubId, setCancelingSubId] = useState(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

  const [toast, setToast] = useState(null);
  const passwordSectionRef = useRef(null);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

 const loadSubscriptionsAndOrders = useCallback(async () => {
    setIsLoadingActivity(true);
    const localSaved = readLocalOrders();
    try {
      const [subsRes, ordersRes] = await Promise.allSettled([
        getMySubscriptions(),
        getMyOrders(),
      ]);
      if (subsRes.status === 'fulfilled') {
        setSubscriptions(subsRes.value);
      }
      if (ordersRes.status === 'fulfilled') {
        const apiList = Array.isArray(ordersRes.value)
          ? ordersRes.value
          : Array.isArray(ordersRes.value?.orders)
          ? ordersRes.value.orders
          : [];
        const merged = [...apiList];
        for (const loc of localSaved) {
          const exists = merged.some(
            (o) => String(o.id ?? o.orderId) === String(loc.id ?? loc.orderId)
          );
          if (!exists) merged.unshift(loc);
        }
        setOrders(merged);
      } else {
        setOrders(localSaved);
      }
    } finally {
      setIsLoadingActivity(false);
    }
  }, []);

  useEffect(() => {
    loadSubscriptionsAndOrders();
  }, [loadSubscriptionsAndOrders]);

  useEffect(() => {
    if (profile) {
      setProfileForm({
        fullName: profile.fullName || '',
        phoneNumber: profile.phoneNumber || '',
        address: profile.address || '',
      });
    }
  }, [profile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await updateProfileMutation.mutateAsync({
        fullName: profileForm.fullName.trim(),
        phoneNumber: profileForm.phoneNumber.trim(),
        address: profileForm.address.trim(),
      });
      setIsEditingProfile(false);
      showToast(res?.message || 'تم تحديث بيانات الحساب بنجاح', 'success');
    } catch (err) {
      showToast(err?.message || 'تعذّر تحديث بيانات الحساب.', 'error');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      showToast('يرجى إدخال كلمة المرور الحالية والجديدة.', 'error');
      return;
    }

    try {
      const res = await changePasswordMutation.mutateAsync({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '' });
      setIsChangingPassword(false);
      showToast(res?.message || 'تم تغيير كلمة المرور بنجاح', 'success');
    } catch (err) {
      showToast(err?.message || 'تعذّر تغيير كلمة المرور.', 'error');
    }
  };

  const handleCancelRenewal = async (sub) => {
    const id = sub.id ?? sub.subscriptionId;
    setCancelingSubId(id);
    try {
      const res = await cancelSubscriptionRenewal(id);
      showToast(
        res?.message ||
          'تم إيقاف التجديد التلقائي، وسيستمر الاشتراك حتى نهاية مدته.',
        'success'
      );
      await loadSubscriptionsAndOrders();
    } catch (err) {
      showToast(
        err?.message || 'تعذّر إيقاف التجديد التلقائي.',
        'error'
      );
    } finally {
      setCancelingSubId(null);
    }
  };

  const handleInspectOrder = async (order) => {
    const id = order.id ?? order.orderId;
    try {
      const details = await getOrderById(id);
      setSelectedOrderDetails(details || order);
    } catch {
      setSelectedOrderDetails(order);
    }
  };

  const scrollToPassword = () => {
    setIsChangingPassword(true);
    setTimeout(() => {
      passwordSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
  };

  const LOCAL_ORDERS_KEY = 'rekids_local_orders';

function readLocalOrders() {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

  const displayName = profile?.fullName || 'سارة محمد';
  const avatarInitial = displayName.trim().charAt(0) || 'س';
  const primarySub = subscriptions[0];

  return (
    <div dir="rtl" className="min-h-screen bg-[#fff4e6] text-brand-ink relative">
      {/* خلفية مكررة بشفافية ناعمة */}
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
          activeNav="profile"
          points={120}
          cartCount={cartCount}
          swapsCount={swapsCount}
          onOpenCart={onBackToStore}
          onOpenSwaps={onBackToStore}
          onGoHome={onGoHome}
          onGoStore={onBackToStore}
          onGoSell={onGoSell}
          onOpenProfileNotice={() =>
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }
        />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 md:pt-24 pb-16 space-y-5">
          {/* 1. بطاقة بيانات الحساب الرئيسية */}
          <section className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-5">
            {isError ? (
              <div className="bg-red-50/90 border border-brand-pink/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-bold text-[#8a1c31]">
                  {error?.message || 'تعذّر تحميل بيانات الحساب حالياً.'}
                </span>
                <Button variant="outline" size="sm" onClick={() => refetch()}>
                  <Button.Text>إعادة المحاولة</Button.Text>
                </Button>
              </div>
            ) : (
              <>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#ffe4e8] text-[#c84b63] font-extrabold text-xl sm:text-2xl flex items-center justify-center shrink-0">
                      {avatarInitial}
                    </div>

                    <div className="text-right">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-lg sm:text-2xl font-extrabold text-black">
                          {isLoading ? '...' : displayName}
                        </h1>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#c9f3e2] text-[#0f5132]">
                          حساب موثق
                        </span>
                      </div>
                      <p
                        dir="ltr"
                        className="text-xs sm:text-sm text-neutral-500 text-right mt-0.5"
                      >
                        {isLoading
                          ? '...'
                          : profile?.email || 'sara@example.com'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile((prev) => !prev)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-brand-pink hover:bg-brand-pink-dark text-white shadow-2xs transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>
                        {isEditingProfile ? 'إلغاء التعديل' : 'تعديل المعلومات'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={scrollToPassword}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-white hover:bg-[#fff9f2] text-brand-ink border border-neutral-200 transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5 text-neutral-500" />
                      <span>تعديل كلمة المرور</span>
                    </button>
                  </div>
                </div>

                {isEditingProfile ? (
                  <form
                    onSubmit={handleSaveProfile}
                    className="pt-4 border-t border-neutral-100 space-y-4 text-right"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-extrabold text-brand-ink mb-1.5">
                          الاسم الكامل
                        </label>
                        <input
                          type="text"
                          required
                          value={profileForm.fullName}
                          onChange={(e) =>
                            setProfileForm((prev) => ({
                              ...prev,
                              fullName: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-brand-ink mb-1.5">
                          رقم الهاتف
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={profileForm.phoneNumber}
                          onChange={(e) =>
                            setProfileForm((prev) => ({
                              ...prev,
                              phoneNumber: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm text-right focus:bg-white focus:outline-none focus:border-brand-pink"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-brand-ink mb-1.5">
                          العنوان
                        </label>
                        <input
                          type="text"
                          value={profileForm.address}
                          onChange={(e) =>
                            setProfileForm((prev) => ({
                              ...prev,
                              address: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="pink"
                      size="sm"
                      disabled={updateProfileMutation.isPending}
                    >
                      <Button.Icon>
                        <Save className="w-4 h-4" />
                      </Button.Icon>
                      <Button.Text>
                        {updateProfileMutation.isPending
                          ? 'جاري الحفظ...'
                          : 'حفظ التغييرات'}
                      </Button.Text>
                    </Button>
                  </form>
                ) : (
                  <div className="pt-4 border-t border-neutral-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-right">
                    <div>
                      <span className="block text-[11px] font-semibold text-neutral-400">
                        الاسم الكامل
                      </span>
                      <span className="block text-xs sm:text-sm font-extrabold text-black mt-0.5">
                        {isLoading ? '...' : profile?.fullName || '—'}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[11px] font-semibold text-neutral-400">
                        البريد الإلكتروني
                      </span>
                      <span
                        dir="ltr"
                        className="block text-xs sm:text-sm font-extrabold text-black text-right mt-0.5 truncate"
                      >
                        {isLoading ? '...' : profile?.email || '—'}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[11px] font-semibold text-neutral-400">
                        رقم الهاتف
                      </span>
                      <span
                        dir="ltr"
                        className="block text-xs sm:text-sm font-extrabold text-black text-right mt-0.5"
                      >
                        {isLoading ? '...' : profile?.phoneNumber || '—'}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[11px] font-semibold text-neutral-400">
                        العنوان
                      </span>
                      <span className="block text-xs sm:text-sm font-extrabold text-black mt-0.5">
                        {isLoading ? '...' : profile?.address || '—'}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          {/* 2. صف بطاقتي حالة الاشتراك وملخص رصيد النقاط */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="rounded-[28px] p-5 sm:p-6 bg-[#c9f3e2] border border-[#8ce0bf] shadow-[0_6px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4 text-right">
              <div className="flex items-center justify-between">
                <h2 className="text-sm sm:text-base font-extrabold text-[#0f5132]">
                  حالة الاشتراك
                </h2>
                <span className="px-3 py-0.5 rounded-full text-xs font-extrabold bg-white/85 text-[#0f5132]">
                  {primarySub ? primarySub.status || 'نشط' : 'جاهز'}
                </span>
              </div>

              {primarySub ? (
                <div className="space-y-1.5">
                  <p className="text-lg sm:text-xl font-extrabold text-black">
                    {primarySub.planName ||
                      primarySub.subscriptionPlan?.name ||
                      `باقة #${primarySub.subscriptionPlanId}`}
                  </p>
                  <p className="text-xs font-semibold text-[#198754]">
                    الطفل: #{primarySub.childId} • التجديد التلقائي:{' '}
                    {primarySub.autoRenew === false ? 'متوقف' : 'مفعل'}
                  </p>
                  {primarySub.autoRenew !== false && (
                    <button
                      type="button"
                      disabled={
                        cancelingSubId ===
                        (primarySub.id ?? primarySub.subscriptionId)
                      }
                      onClick={() => handleCancelRenewal(primarySub)}
                      className="mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-extrabold bg-white/90 text-[#8a1c31] hover:bg-white transition-colors"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>إيقاف التجديد التلقائي</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-lg sm:text-xl font-extrabold text-black">
                    لا يوجد اشتراك فعال حالياً
                  </p>
                  <p className="text-xs font-semibold text-[#198754]">
                    يمكنك الاشتراك بباقة 30 يوماً من قسم الباقات في المتجر.
                  </p>
                </div>
              )}
            </section>

            <section className="rounded-[28px] p-5 sm:p-6 bg-white border border-black/[0.04] shadow-[0_8px_28px_rgba(0,0,0,0.04)] flex flex-col justify-between space-y-4 text-right">
              <div className="flex items-center justify-between">
                <h2 className="text-sm sm:text-base font-extrabold text-black">
                  ملخص رصيد النقاط
                </h2>
                <span className="text-base sm:text-lg font-extrabold text-black">
                  120 نقطة
                </span>
              </div>

              <div className="space-y-2.5 pt-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-neutral-600">
                    إرجاع صندوق في الموعد المحدد
                  </span>
                  <span className="font-extrabold text-[#198754]">
                    +50 نقطة
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-bold text-neutral-600">
                    مكافأة دعوة صديقة للمنصة
                  </span>
                  <span className="font-extrabold text-[#198754]">
                    +70 نقطة
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* 3. قسم الأطفال مع زر إضافة طفل */}
          <ChildrenSection onNotify={showToast} />

          {/* 4. قسم طلباتي (GET /orders/my) */}
          <section className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-4 text-right">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#fff4e6] text-brand-pink flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-black">
                    طلباتي ({orders.length})
                  </h2>
                  <p className="text-xs text-neutral-500">
                    طلبات الشراء والبيع والإيجار والتبديل الخاصة بحسابك
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={loadSubscriptionsAndOrders}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-[#fff9f2] hover:bg-[#fff2e0] text-brand-ink"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    isLoadingActivity ? 'animate-spin' : ''
                  }`}
                />
                <span>تحديث</span>
              </button>
            </div>

            {orders.length === 0 ? (
              <p className="text-xs sm:text-sm text-neutral-500 text-center py-4">
                لا توجد طلبات مسجلة لحسابك حتى الآن.
              </p>
            ) : (
              <div className="space-y-2.5">
                {orders.map((ord) => {
                  const oid = ord.id ?? ord.orderId;
                  return (
                    <div
                      key={oid}
                      className="rounded-2xl bg-[#fff9f2] border border-black/[0.04] p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-extrabold text-black">
                          طلب #{oid} —{' '}
                          <span className="text-brand-pink">
                            {ord.orderType || 'Order'}
                          </span>
                        </p>
                        <p className="text-xs text-neutral-500">
                          الحالة: {ord.status || 'Pending'}
                          {ord.notes ? ` • ${ord.notes}` : ''}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleInspectOrder(ord)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-white border border-neutral-200 hover:border-brand-pink"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>التفاصيل</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {selectedOrderDetails && (
              <div className="rounded-2xl bg-[#fff4e6] p-4 border border-brand-pink/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-black">
                    تفاصيل الطلب #{selectedOrderDetails.id ?? selectedOrderDetails.orderId}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedOrderDetails(null)}
                    className="text-xs font-bold text-neutral-500 hover:text-black"
                  >
                    إغلاق
                  </button>
                </div>
                <pre
                  dir="ltr"
                  className="text-[11px] bg-white rounded-xl p-3 overflow-x-auto text-left text-neutral-700"
                >
                  {JSON.stringify(selectedOrderDetails, null, 2)}
                </pre>
              </div>
            )}
          </section>

          {/* 5. قسم تغيير كلمة المرور */}
          <section
            ref={passwordSectionRef}
            className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-4"
          >
            <div className="flex items-center justify-between gap-3 border-b border-neutral-100 pb-3.5">
              <div className="flex items-center gap-3 text-right">
                <div className="w-10 h-10 rounded-2xl bg-[#ffe4e8] text-[#c84b63] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-black">
                    تغيير كلمة المرور
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    تحديث كلمة مرور الحساب للحفاظ على أمانه
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsChangingPassword((prev) => !prev)}
                className="text-xs font-extrabold text-brand-pink hover:underline"
              >
                {isChangingPassword ? 'إخفاء' : 'فتح النموذج'}
              </button>
            </div>

            {isChangingPassword && (
              <form
                onSubmit={handleChangePassword}
                className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end text-right"
              >
                <div>
                  <label className="block text-xs font-extrabold text-brand-ink mb-1.5">
                    كلمة المرور الحالية
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                    placeholder="••••••••"
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-brand-ink mb-1.5">
                    كلمة المرور الجديدة
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    placeholder="••••••••"
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                  />
                </div>

                <Button
                  type="submit"
                  variant="pink"
                  size="md"
                  disabled={changePasswordMutation.isPending}
                >
                  <Button.Text>
                    {changePasswordMutation.isPending
                      ? 'جاري التغيير...'
                      : 'تغيير كلمة المرور'}
                  </Button.Text>
                </Button>
              </form>
            )}
          </section>
        </main>

        {toast && (
          <div className="fixed bottom-5 left-5 z-50 bg-white border border-brand-mint/40 shadow-lg rounded-2xl px-4 py-3 flex items-center gap-2.5 max-w-sm">
            {toast.tone === 'error' ? (
              <AlertCircle className="w-5 h-5 text-brand-pink shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-brand-mint-dark shrink-0" />
            )}
            <p className="text-xs sm:text-sm font-bold text-brand-ink flex-1 leading-relaxed">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => setToast(null)}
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