import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  LayoutGrid,
  ShoppingBag,
  CreditCard,
  ShieldCheck,
  FileBarChart2,
  Menu,
  X,
  ArrowRight,
  TrendingUp,
  Users,
  Repeat,
  CheckCircle2,
  AlertCircle,
  Lock,
  Plus,
  RefreshCw,
  LogOut,
  Trash2,
  ImagePlus,
  Check,
  Ban,
  Eye,
  PowerOff,
} from 'lucide-react';
import logoImg from '../../assets/images/logo.svg';
import {
  getAdminToken,
  setAdminToken,
  loginAdmin,
  getAdminPendingProducts,
  getAdminAllProducts,
  createAdminProduct,
  reviewAdminProduct,
  deleteAdminProduct,
} from '../../services/adminAndProductsService';
import {
  getAdminAllOrders,
  getAdminOrderById,
  approveAdminOrder,
  rejectAdminOrder,
  updateAdminOrderStatus,
  createAdminSubscriptionPlan,
  getAdminAllSubscriptionPlans,
  updateAdminSubscriptionPlan,
  deactivateAdminSubscriptionPlan,
} from '../../services/ordersAndSubscriptionsService';
import { addUserPoints } from '../../utils/pointsManager';


const MONTHLY_CHART_DATA = [
  { month: 'يوليو', profit: 52, subs: 38 },
  { month: 'أغسطس', profit: 64, subs: 44 },
  { month: 'سبتمبر', profit: 71, subs: 49 },
  { month: 'أكتوبر', profit: 68, subs: 52 },
  { month: 'نوفمبر', profit: 84, subs: 58 },
  { month: 'ديسمبر', profit: 96, subs: 66 },
];

const handleReviewProduct = async (product, status) => {
    const id = product.productId ?? product.id;
    if (!id) return;

    try {
      const res = await reviewAdminProduct(id, status);

      if (status === 'Approved') {
        const awardedPoints =
          Number(res?.pointsAwarded) ||
          Number(product?.pointsReward) ||
          Math.max(25, Math.round((Number(product?.price) || 100) * 0.5));

        const newBalance = addUserPoints(awardedPoints);
        notifyUser(
          res?.message ||
            `تمت الموافقة على القطعة وإضافة ${awardedPoints} نقطة إلى رصيد المستخدم (الرصيد الحالي: ${newBalance} نقطة).`
        );
      } else {
        notifyUser(res?.message || 'تم رفض الطلب وتحديث حالته.');
      }

      await fetchAdminData();
    } catch (err) {
      notifyUser(err?.message || 'تعذّر تحديث حالة المنتج.', 'error');
    }
  };

const NAV_ITEMS = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutGrid },
  { id: 'sales', label: 'طلبات المستخدمين', icon: ShoppingBag, hasBadge: true },
  { id: 'inventory', label: 'إدارة المنتجات', icon: ShieldCheck },
  { id: 'subscriptions', label: 'الباقات والاشتراكات', icon: CreditCard },
  { id: 'reports', label: 'التقارير', icon: FileBarChart2 },
];

const ORDER_STATUS_OPTIONS = [
  'Pending',
  'Approved',
  'Rejected',
  'Processing',
  'Completed',
  'Cancelled',
];

export default function AdminDashboard({ onBackToStore, onGoHome }) {
  const [adminToken, setTokenState] = useState(() => getAdminToken());
  const [loginEmail, setLoginEmail] = useState('admin@rekids.com');
  const [loginPassword, setLoginPassword] = useState('Admin12345678Admin');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeNav, setActiveNav] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // بيانات المنتجات
  const [pendingProducts, setPendingProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [apiError, setApiError] = useState('');
  const [reviewingId, setReviewingId] = useState(null);

  // بيانات طلبات المستخدمين والباقات للأدمن
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminPlans, setAdminPlans] = useState([]);
  const [selectedOrderDetail, setSelectedOrderDetail] = useState(null);
  const [rejectReasons, setRejectReasons] = useState({});
  const [planForm, setPlanForm] = useState({
    name: '',
    description: '',
    monthlyPrice: '',
  });
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);

  // نموذج إضافة منتج جديد للأدمن (POST /admin/products)
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [productImagePreview, setProductImagePreview] = useState('');
  const adminImageInputRef = useRef(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    size: '4Y',
    price: '',
    categoryId: 1,
  });

  const [notice, setNotice] = useState({ text: '', tone: 'success' });

  const notifyUser = (text, tone = 'success') => {
    setNotice({ text, tone });
    setTimeout(() => {
      setNotice((prev) =>
        prev.text === text ? { text: '', tone: 'success' } : prev
      );
    }, 3500);
  };

  const handleAdminImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProductImagePreview(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const fetchAdminData = useCallback(async () => {
    if (!getAdminToken()) return;
    setIsLoadingData(true);
    setApiError('');
    try {
      const [pendingList, fullList, ordersRes, plansRes] = await Promise.all([
        getAdminPendingProducts(),
        getAdminAllProducts(),
        getAdminAllOrders().catch(() => []),
        getAdminAllSubscriptionPlans().catch(() => []),
      ]);
      setPendingProducts(pendingList);
      setAllProducts(fullList);
      setAdminOrders(ordersRes);
      setAdminPlans(plansRes);
    } catch (err) {
      setApiError(err?.message || 'تعذّر جلب البيانات من السيرفر.');
      if (err?.status === 401 || err?.status === 403) {
        setAdminToken(null);
        setTokenState(null);
      }
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (adminToken) {
      fetchAdminData();
    }
  }, [adminToken, fetchAdminData]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');
    try {
      const res = await loginAdmin({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      const token = getAdminToken();
      if (!token) {
        throw new Error('لم يرجع accessToken من السيرفر.');
      }
      setTokenState(token);
      notifyUser(res?.message || 'تم تسجيل دخول الأدمن بنجاح.');
    } catch (err) {
      setLoginError(err?.message || 'فشل تسجيل دخول الأدمن.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    setTokenState(null);
    setPendingProducts([]);
    setAllProducts([]);
    setAdminOrders([]);
    setAdminPlans([]);
  };

 // الموافقة أو الرفض على منتجات المراجعة (PATCH /admin/products/:id/review)
  const handleDecision = async (product, status) => {
    const id = product.productId ?? product.id;
    if (!id) return;
    setReviewingId(id);
    try {
      const res = await reviewAdminProduct(id, status);

      if (status === 'Approved') {
        const awardedPoints =
          Number(res?.pointsAwarded) ||
          Number(product?.pointsReward) ||
          Math.max(25, Math.round((Number(product?.price) || 100) * 0.5)) ||
          50;

        const nextBalance = addUserPoints(awardedPoints);
        notifyUser(
          res?.message ||
            `تمت الموافقة على «${product.name}» وإضافته للمتجر (+${awardedPoints} نقطة، الرصيد الحالي: ${nextBalance}).`
        );
      } else {
        notifyUser(res?.message || `تم رفض «${product.name}».`);
      }

      await fetchAdminData();
    } catch (err) {
      notifyUser(err?.message || 'فشل تحديث حالة المنتج.', 'error');
    } finally {
      setReviewingId(null);
    }
  };

  // إضافة منتج جديد من الأدمن (POST /admin/products)
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    const trimmedName = productForm.name.trim();
    if (!trimmedName || !productForm.price) {
      notifyUser('يرجى إدخال اسم المنتج والسعر.', 'error');
      return;
    }

    setIsCreatingProduct(true);
    try {
      await createAdminProduct({
        name: trimmedName,
        description: productForm.description.trim() || 'قطن مريح للأطفال',
        size: productForm.size.trim() || '4Y',
        price: Number(productForm.price),
        categoryId: Number(productForm.categoryId) || 1,
      });

      if (productImagePreview) {
        try {
          const savedImages = JSON.parse(
            localStorage.getItem('rekids_admin_product_images') || '{}'
          );
          savedImages[trimmedName] = productImagePreview;
          localStorage.setItem(
            'rekids_admin_product_images',
            JSON.stringify(savedImages)
          );
        } catch {
          // تجاهل في حال امتلاء التخزين المحلي
        }
      }

      setProductImagePreview('');
      setProductForm({
        name: '',
        description: '',
        size: '4Y',
        price: '',
        categoryId: 1,
      });
      setIsAddProductOpen(false);
      notifyUser('تمت إضافة المنتج بنجاح بحالة Approved.');
      await fetchAdminData();
    } catch (err) {
      notifyUser(err?.message || 'فشل إضافة المنتج.', 'error');
    } finally {
      setIsCreatingProduct(false);
    }
  };

  // إلغاء تفعيل منتج (DELETE /admin/products/:id)
 const handleSoftDelete = async (product) => {
    const id = product.productId ?? product.id;
    if (!id) return;

    try {
      const res = await deleteAdminProduct(id);
      setAllProducts((prev) =>
        prev.filter((p) => (p.productId ?? p.id) !== id)
      );
      notifyUser(res?.message || 'تم حذف / إلغاء تفعيل المنتج بنجاح.');
      await fetchAdminData();
    } catch (err) {
      notifyUser(
        err?.message || 'تعذّر حذف المنتج من السيرفر.',
        'error'
      );
    }
  };

  // إجراءات طلبات المستخدمين للأدمن
  const handleInspectAdminOrder = async (order) => {
    const id = order.id ?? order.orderId;
    try {
      const detail = await getAdminOrderById(id);
      setSelectedOrderDetail(detail || order);
    } catch {
      setSelectedOrderDetail(order);
    }
  };

  const handleApproveOrder = async (order) => {
    const id = order.id ?? order.orderId;
    try {
      await approveAdminOrder(id);
      notifyUser(`تمت الموافقة على الطلب #${id}.`);
      await fetchAdminData();
    } catch (err) {
      notifyUser(err?.message || 'فشل قبول الطلب.', 'error');
    }
  };

  const handleRejectOrder = async (order) => {
    const id = order.id ?? order.orderId;
    const reason =
      (rejectReasons[id] || '').trim() || 'Product is not available';
    try {
      await rejectAdminOrder(id, reason);
      notifyUser(`تم رفض الطلب #${id}.`);
      await fetchAdminData();
    } catch (err) {
      notifyUser(err?.message || 'فشل رفض الطلب.', 'error');
    }
  };

  const handleChangeOrderStatus = async (order, status) => {
    const id = order.id ?? order.orderId;
    try {
      await updateAdminOrderStatus(id, status);
      notifyUser(`تم تحديث حالة الطلب #${id} إلى ${status}.`);
      await fetchAdminData();
    } catch (err) {
      notifyUser(err?.message || 'فشل تحديث حالة الطلب.', 'error');
    }
  };


  // إجراءات خطط الاشتراك للأدمن
  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!planForm.name.trim() || !planForm.monthlyPrice) {
      notifyUser('يرجى إدخال اسم الباقة والسعر الشهري.', 'error');
      return;
    }

    setIsCreatingPlan(true);
    try {
      await createAdminSubscriptionPlan({
        name: planForm.name.trim(),
        description:
          planForm.description.trim() || 'Monthly clothing subscription',
        monthlyPrice: Number(planForm.monthlyPrice),
      });
      setPlanForm({ name: '', description: '', monthlyPrice: '' });
      notifyUser('تمت إضافة خطة الاشتراك بنجاح.');
      await fetchAdminData();
    } catch (err) {
      notifyUser(err?.message || 'فشل إضافة خطة الاشتراك.', 'error');
    } finally {
      setIsCreatingPlan(false);
    }
  };

  const handleQuickPriceBump = async (plan) => {
    const id = plan.id ?? plan.subscriptionPlanId;
    const currentPrice = Number(plan.monthlyPrice ?? plan.price ?? 25);
    try {
      await updateAdminSubscriptionPlan(id, {
        monthlyPrice: currentPrice + 5,
        isActive: true,
      });
      notifyUser(`تم تحديث سعر الباقة #${id}.`);
      await fetchAdminData();
    } catch (err) {
      notifyUser(err?.message || 'فشل تحديث الباقة.', 'error');
    }
  };

  const handleDeactivatePlan = async (plan) => {
    const id = plan.id ?? plan.subscriptionPlanId;
    try {
      await deactivateAdminSubscriptionPlan(id);
      notifyUser(`تم إلغاء تفعيل الباقة #${id}.`);
      await fetchAdminData();
    } catch (err) {
      notifyUser(err?.message || 'فشل إلغاء تفعيل الباقة.', 'error');
    }
  };

  // شاشة تسجيل دخول الأدمن إذا لم يكن مسجلاً
  if (!adminToken) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#fff4e6] text-brand-ink flex flex-col items-center justify-center p-4 gap-5"
      >
        <div className="flex flex-col items-center justify-center">
          <img
            src={logoImg}
            alt="Rekids"
            className="h-20 sm:h-24 w-auto object-contain drop-shadow-xs"
          />
        </div>

        <div className="bg-white rounded-[30px] max-w-md w-full p-6 sm:p-8 shadow-xl border border-black/[0.05] space-y-6">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffe4e8] text-[#b4233c] text-xs font-extrabold">
              <Lock className="w-3.5 h-3.5" />
              <span>بوابة الإدارة</span>
            </div>

            <button
              type="button"
              onClick={onBackToStore}
              className="text-xs font-extrabold text-neutral-500 hover:text-brand-pink"
            >
              العودة للمتجر
            </button>
          </div>

          <div className="text-right space-y-1">
            <h1 className="text-2xl font-extrabold text-black pt-1">
              تسجيل دخول الأدمن
            </h1>
            <p className="text-xs text-neutral-500">
              أدخلي بيانات حساب الأدمن لإدارة المنتجات ومراجعة طلبات البيع.
            </p>
          </div>

          {loginError && (
            <div className="bg-red-50 border border-brand-pink/40 rounded-2xl p-3 text-xs font-bold text-[#8a1c31] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-brand-pink shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4 text-right">
            <div>
              <label className="block text-xs font-extrabold text-black mb-1.5">
                البريد الإلكتروني للأدمن
              </label>
              <input
                type="email"
                dir="ltr"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-2xl bg-[#fff9f2] border border-neutral-200 px-4 py-2.5 text-sm text-right focus:bg-white focus:outline-none focus:border-brand-pink"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-black mb-1.5">
                كلمة المرور
              </label>
              <input
                type="password"
                dir="ltr"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-2xl bg-[#fff9f2] border border-neutral-200 px-4 py-2.5 text-sm text-right focus:bg-white focus:outline-none focus:border-brand-pink"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 px-5 rounded-full bg-brand-pink hover:bg-brand-pink-dark disabled:opacity-50 text-white font-extrabold text-sm shadow-md shadow-brand-pink/25 transition-all"
            >
              {isLoggingIn ? 'جاري تسجيل الدخول...' : 'دخول لوحة الإدارة'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#fff4e6] text-brand-ink">
      {/* هيدر الموبايل العلوي */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#fff4e6]/95 backdrop-blur-xs border-b border-black/[0.05] px-4 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="قائمة الإدارة"
          className="w-10 h-10 rounded-full bg-brand-pink text-white flex items-center justify-center shadow-xs"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#c9f3e2] text-[#0f5132]">
            ReKids
          </span>
          <span className="text-lg font-extrabold text-[#b4233c]">
            لوحة الإدارة
          </span>
        </div>

        <button
          type="button"
          onClick={handleAdminLogout}
          className="text-xs font-extrabold text-neutral-600 hover:text-brand-pink"
        >
          خروج
        </button>
      </header>

      {/* قائمة الموبايل المنسدلة */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-black/[0.06] px-4 py-3 space-y-1.5 shadow-md">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm font-bold transition-colors ${
                  active
                    ? 'bg-[#ffe4e8] text-[#b4233c] font-extrabold'
                    : 'text-neutral-600 hover:bg-[#fff9f2]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                {item.hasBadge && pendingProducts.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-[#ffe4e8] text-[#b4233c]">
                    {pendingProducts.length}
                  </span>
                )}
              </button>
            );
          })}
          <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onBackToStore?.();
              }}
              className="text-brand-pink hover:underline"
            >
              العودة للمتجر
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onGoHome?.();
              }}
              className="text-neutral-500 hover:underline"
            >
              الرئيسية
            </button>
          </div>
        </div>
      )}

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* الشريط الجانبي للديسكتوب */}
        <aside className="hidden lg:flex lg:col-span-3 xl:col-span-2 bg-white rounded-[28px] p-4 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] flex-col justify-between min-h-[680px] sticky top-6">
          <div className="space-y-4">
            <div className="px-2 pt-1 pb-3 border-b border-neutral-100 flex items-center justify-between">
              <button
                type="button"
                onClick={onGoHome}
                className="flex items-center gap-2 focus:outline-none"
              >
                <img
                  src={logoImg}
                  alt="Rekids"
                  className="h-9 w-auto object-contain"
                />
              </button>
              <button
                type="button"
                onClick={onBackToStore}
                title="العودة للمتجر"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-neutral-500 hover:text-brand-pink"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>المتجر</span>
              </button>
            </div>

            <nav className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-colors ${
                      active
                        ? 'bg-[#ffe4e8] text-[#b4233c] font-extrabold'
                        : 'text-neutral-600 hover:bg-[#fff9f2]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.hasBadge && pendingProducts.length > 0 && (
                      <span className="min-w-[22px] h-5 px-1.5 rounded-full text-xs font-extrabold bg-[#ffe4e8] text-[#b4233c] flex items-center justify-center">
                        {pendingProducts.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={handleAdminLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl text-xs font-extrabold bg-[#fff9f2] hover:bg-red-50 text-neutral-600 hover:text-red-600 border border-black/[0.04] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل خروج الأدمن</span>
          </button>
        </aside>

        {/* المحتوى الرئيسي */}
        <main className="lg:col-span-9 xl:col-span-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="hidden lg:block text-right space-y-1">
              <h1 className="text-2xl xl:text-3xl font-extrabold text-black">
                لوحة تحكم الإدارة والتحليلات
              </h1>
              <p className="text-xs sm:text-sm text-neutral-500">
                متابعة الأداء المالي، إدارة المنتجات والباقات، ومراجعة الطلبات.
              </p>
            </div>

            <div className="flex items-center gap-2.5 mr-auto">
              <button
                type="button"
                onClick={fetchAdminData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold bg-white text-brand-ink border border-black/[0.06] hover:border-brand-pink transition-colors"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`}
                />
                <span>تحديث البيانات</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAddProductOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold bg-brand-pink hover:bg-brand-pink-dark text-white shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة منتج جديد</span>
              </button>
            </div>
          </div>

          {notice.text && (
            <div
              className={`border rounded-2xl px-4 py-3 flex items-center gap-2.5 shadow-xs text-xs sm:text-sm font-bold ${
                notice.tone === 'error'
                  ? 'bg-red-50 border-brand-pink/40 text-[#8a1c31]'
                  : 'bg-white border-[#8ce0bf] text-[#0f5132]'
              }`}
            >
              {notice.tone === 'error' ? (
                <AlertCircle className="w-4 h-4 text-brand-pink shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#157347] shrink-0" />
              )}
              <span>{notice.text}</span>
            </div>
          )}

          {apiError && (
            <div className="bg-red-50 border border-brand-pink/40 rounded-2xl p-4 text-xs sm:text-sm font-bold text-[#8a1c31] flex items-center justify-between gap-3">
              <span>{apiError}</span>
              <button
                type="button"
                onClick={fetchAdminData}
                className="px-3 py-1 rounded-xl bg-white text-xs font-extrabold"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {/* نموذج إضافة منتج من الأدمن (POST /admin/products) */}
          {isAddProductOpen && (
            <section className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.05)] border border-brand-pink/25 space-y-4 text-right">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div>
                  <h2 className="text-lg font-extrabold text-black">
                    إضافة منتج جديد للمتجر (Approved تلقائياً)
                  </h2>
                  <p className="text-xs text-neutral-500">
                    يُرسل إلى POST /admin/products ويظهر مباشرة في المتجر العام.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#fff4e6] flex items-center justify-center text-neutral-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={handleCreateProduct}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 items-end"
              >
                <div className="sm:col-span-2 lg:col-span-2">
                  <label className="block text-xs font-extrabold text-black mb-1">
                    صورة المنتج
                  </label>
                  <input
                    ref={adminImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAdminImageChange}
                    className="hidden"
                  />
                  <div
                    onClick={() => adminImageInputRef.current?.click()}
                    className="cursor-pointer rounded-xl bg-[#fff9f2] hover:bg-[#fff2e0] border border-dashed border-brand-pink/50 px-3.5 py-2 flex items-center gap-3 transition-colors h-[44px]"
                  >
                    {productImagePreview ? (
                      <>
                        <img
                          src={productImagePreview}
                          alt="معاينة المنتج"
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                        />
                        <span className="text-xs font-bold text-black truncate">
                          تم اختيار الصورة (اضغطي للتغيير)
                        </span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="w-4 h-4 text-brand-pink shrink-0" />
                        <span className="text-xs font-bold text-neutral-600 truncate">
                          اضغطي لاختيار صورة القطعة
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-xs font-extrabold text-black mb-1">
                    اسم المنتج (name) *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    placeholder="Kids Summer T-Shirt"
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-black mb-1">
                    المقاس (size)
                  </label>
                  <input
                    type="text"
                    value={productForm.size}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        size: e.target.value,
                      }))
                    }
                    placeholder="4Y"
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-black mb-1">
                    السعر بالليرة (ل.س) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    placeholder="75000"
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-4">
                  <label className="block text-xs font-extrabold text-black mb-1">
                    الوصف (description)
                  </label>
                  <input
                    type="text"
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Cotton summer t-shirt for kids"
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-black mb-1">
                    رقم الفئة
                  </label>
                  <input
                    type="number"
                    required
                    value={productForm.categoryId}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        categoryId: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isCreatingProduct}
                  className="py-2.5 px-5 rounded-xl bg-[#66cdaa] hover:bg-[#52b895] disabled:opacity-50 text-white font-extrabold text-sm transition-colors"
                >
                  {isCreatingProduct ? 'جاري النشر...' : 'حفظ ونشر المنتج'}
                </button>
              </form>
            </section>
          )}

          {/* البطاقات الإحصائية الأربع */}
          <section className="grid grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
            <div className="bg-white rounded-[24px] p-4 sm:p-5 shadow-[0_6px_22px_rgba(0,0,0,0.03)] border border-black/[0.04] text-right space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-500">
                <span>إجمالي الأرباح</span>
                <span className="w-7 h-7 rounded-xl bg-[#ffe4e8] text-[#c84b63] flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-black">
                84,250 ل.س
              </p>
              <p className="text-[11px] font-extrabold text-[#198754]">
                +18%{' '}
                <span className="hidden sm:inline font-semibold text-neutral-500">
                  عن الشهر الماضي
                </span>
              </p>
            </div>

            <div className="bg-white rounded-[24px] p-4 sm:p-5 shadow-[0_6px_22px_rgba(0,0,0,0.03)] border border-black/[0.04] text-right space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-500">
                <span>إجمالي الطلبات</span>
                <span className="hidden sm:flex w-7 h-7 rounded-xl bg-[#c9f3e2] text-[#0f5132] items-center justify-center">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-black">
                {adminOrders.length}
              </p>
              <p className="text-[11px] font-semibold text-neutral-500">
                من /admin/orders
              </p>
            </div>

            <div className="bg-white rounded-[24px] p-4 sm:p-5 shadow-[0_6px_22px_rgba(0,0,0,0.03)] border border-black/[0.04] text-right space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-500">
                <span>منتجات بانتظار المراجعة</span>
                <span className="hidden sm:flex w-7 h-7 rounded-xl bg-[#fff1df] text-[#7a4b1e] items-center justify-center">
                  <Repeat className="w-4 h-4" />
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-black">
                {pendingProducts.length}
              </p>
              <p className="text-[11px] font-semibold text-neutral-500">
                من /admin/products/pending
              </p>
            </div>

            <div className="bg-white rounded-[24px] p-4 sm:p-5 shadow-[0_6px_22px_rgba(0,0,0,0.03)] border border-black/[0.04] text-right space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-500">
                <span>إجمالي المنتجات بالنظام</span>
                <span className="hidden sm:flex w-7 h-7 rounded-xl bg-[#c9f3e2] text-[#0f5132] items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </span>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-black">
                {allProducts.length}
              </p>
              <p className="text-[11px] font-semibold text-neutral-500">
                من /admin/products
              </p>
            </div>
          </section>

          {/* الرسوم البيانية */}
          {activeNav === 'overview' && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 bg-white rounded-[26px] p-5 sm:p-6 shadow-[0_6px_22px_rgba(0,0,0,0.03)] border border-black/[0.04] flex flex-col justify-between gap-4 text-right">
                <h2 className="text-base sm:text-lg font-extrabold text-black">
                  توزيع الإيرادات
                </h2>

                <div className="flex items-center gap-5">
                  <div
                    className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full shrink-0 flex items-center justify-center"
                    style={{
                      background:
                        'conic-gradient(#66cdaa 0% 58%, #ff96a5 58% 82%, #f5c27b 82% 100%)',
                    }}
                  >
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white flex items-center justify-center text-xs font-extrabold text-black">
                      100%
                    </div>
                  </div>

                  <div className="space-y-2 text-xs font-bold text-neutral-700 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#66cdaa] shrink-0" />
                      <span>اشتراكات: 58%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff96a5] shrink-0" />
                      <span>بيع مستعمل: 24%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#f5c27b] shrink-0" />
                      <span>إيجار مناسبات: 18%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="hidden lg:flex lg:col-span-7 bg-white rounded-[26px] p-5 sm:p-6 shadow-[0_6px_22px_rgba(0,0,0,0.03)] border border-black/[0.04] flex-col justify-between gap-4 text-right">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-extrabold text-black">
                    الأرباح والاشتراكات الشهرية
                  </h2>
                  <div className="flex items-center gap-4 text-xs font-bold text-neutral-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff96a5]" />
                      <span>الأرباح</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ffd6dc]" />
                      <span>الاشتراكات</span>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-6 gap-3 items-end h-40 pt-4 border-b border-neutral-100 pb-2">
                  {MONTHLY_CHART_DATA.map((row) => (
                    <div
                      key={row.month}
                      className="flex flex-col items-center gap-2 h-full justify-end"
                    >
                      <div className="w-full flex items-end justify-center gap-1.5 h-28">
                        <div
                          style={{ height: `${row.profit}%` }}
                          className="w-3 sm:w-3.5 rounded-t-full bg-[#ff96a5]"
                        />
                        <div
                          style={{ height: `${row.subs}%` }}
                          className="w-3 sm:w-3.5 rounded-t-full bg-[#ffd6dc]"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-neutral-500">
                        {row.month}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* إدارة طلبات المستخدمين للأدمن (GET /admin/orders + PATCH approve/reject/status) */}
          <section className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-4 text-right">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-extrabold text-black">
                طلبات المستخدمين ({adminOrders.length})
              </h2>
              <span className="text-xs font-bold text-neutral-400">
                /admin/orders
              </span>
            </div>

            {adminOrders.length === 0 ? (
              <div className="bg-[#fff9f2] rounded-2xl p-5 text-center text-xs sm:text-sm font-bold text-neutral-500">
                لا توجد طلبات مستخدمين مسجلة حالياً.
              </div>
            ) : (
              <div className="space-y-3">
                {adminOrders.map((ord) => {
                  const oid = ord.id ?? ord.orderId;
                  return (
                    <div
                      key={oid}
                      className="rounded-2xl bg-[#fff9f2] border border-black/[0.04] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-extrabold text-black">
                            طلب #{oid} — {ord.orderType || 'Order'}
                          </span>
                          <span className="mr-2 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-white text-[#0f5132] border border-black/[0.05]">
                            {ord.status || 'Pending'}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleInspectAdminOrder(ord)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-white border border-neutral-200 hover:border-brand-pink"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>تفاصيل</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleApproveOrder(ord)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-[#66cdaa] hover:bg-[#52b895] text-white"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>قبول</span>
                          </button>

                          <select
                            value={ord.status || 'Pending'}
                            onChange={(e) =>
                              handleChangeOrderStatus(ord, e.target.value)
                            }
                            className="rounded-xl bg-white border border-neutral-200 px-2.5 py-1.5 text-xs font-bold"
                          >
                            {ORDER_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={rejectReasons[oid] || ''}
                          onChange={(e) =>
                            setRejectReasons((prev) => ({
                              ...prev,
                              [oid]: e.target.value,
                            }))
                          }
                          placeholder="سبب الرفض (اختياري)..."
                          className="flex-1 min-w-[180px] rounded-xl bg-white border border-neutral-200 px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleRejectOrder(ord)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-red-50 hover:bg-red-100 text-[#b4233c]"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>رفض الطلب</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {selectedOrderDetail && (
              <div className="rounded-2xl bg-[#fff4e6] p-4 border border-brand-pink/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-black">
                    تفاصيل الطلب #{selectedOrderDetail.id ?? selectedOrderDetail.orderId}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedOrderDetail(null)}
                    className="text-xs font-bold text-neutral-500 hover:text-black"
                  >
                    إغلاق
                  </button>
                </div>
                <pre
                  dir="ltr"
                  className="text-[11px] bg-white rounded-xl p-3 overflow-x-auto text-left text-neutral-700"
                >
                  {JSON.stringify(selectedOrderDetail, null, 2)}
                </pre>
              </div>
            )}
          </section>

          {/* مراجعة المنتجات الواردة من المستخدمين (GET /admin/products/pending + PATCH /review) */}
          <section className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-5">
            <div className="flex items-center justify-between gap-2 text-right">
              <h2 className="text-lg sm:text-xl font-extrabold text-black">
                مراجعة طلبات البيع والمنتجات الواردة
              </h2>
              <span className="text-xs font-bold text-neutral-400">
                {pendingProducts.length} طلبات بانتظار القرار
              </span>
            </div>

            {isLoadingData ? (
              <p className="text-sm text-neutral-500 py-6 text-center">
                جاري جلب الطلبات المعلقة من السيرفر...
              </p>
            ) : pendingProducts.length === 0 ? (
              <div className="bg-[#fff9f2] rounded-2xl p-6 text-center text-xs sm:text-sm font-bold text-neutral-500">
                لا توجد طلبات بيع معلقة (Pending) حالياً.
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-right border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-100 text-xs font-bold text-neutral-400">
                        <th className="py-3 pr-2">القطعة</th>
                        <th className="py-3">الوصف</th>
                        <th className="py-3">القياس</th>
                        <th className="py-3">السعر / التقدير</th>
                        <th className="py-3 pl-2 text-left">الإجراء</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 text-sm">
                      {pendingProducts.map((item) => {
                        const id = item.productId ?? item.id;
                        const isBusy = reviewingId === id;
                        return (
                          <tr key={id} className="hover:bg-[#fff9f2]/60">
                            <td className="py-3.5 pr-2 font-extrabold text-black">
                              {item.name}
                            </td>
                            <td className="py-3.5 text-neutral-600 text-xs max-w-[220px] truncate">
                              {item.description || '—'}
                            </td>
                            <td className="py-3.5 text-neutral-600">
                              {item.size || '—'}
                            </td>
                            <td className="py-3.5 font-extrabold text-black">
                              {Number(item.price || 0)} ل.س
                            </td>
                            <td className="py-3.5 pl-2">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDecision(item, 'Approved')}
                                  className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#66cdaa] hover:bg-[#52b895] disabled:opacity-50 text-white transition-colors"
                                >
                                  قبول وإضافة الرصيد
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDecision(item, 'Rejected')}
                                  className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-white hover:bg-red-50 disabled:opacity-50 text-[#c84b63] border border-[#f5c2c9] transition-colors"
                                >
                                  رفض
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="md:hidden space-y-3">
                  {pendingProducts.map((item) => {
                    const id = item.productId ?? item.id;
                    const isBusy = reviewingId === id;
                    return (
                      <div
                        key={id}
                        className="bg-[#fff9f2] rounded-2xl p-4 border border-black/[0.04] space-y-3 text-right"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-extrabold text-black">
                              {item.name}
                            </h3>
                            <p className="text-xs text-neutral-500 mt-0.5">
                              {item.description || '—'} • {item.size || '—'}
                            </p>
                          </div>
                          <span className="text-sm font-extrabold text-black shrink-0">
                            {Number(item.price || 0)} ل.س
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDecision(item, 'Approved')}
                            className="py-2 px-3 rounded-full text-xs font-extrabold bg-[#66cdaa] hover:bg-[#52b895] disabled:opacity-50 text-white transition-colors"
                          >
                            قبول وإضافة الرصيد
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDecision(item, 'Rejected')}
                            className="py-2 px-3 rounded-full text-xs font-extrabold bg-white hover:bg-red-50 disabled:opacity-50 text-[#c84b63] border border-[#f5c2c9] transition-colors"
                          >
                            رفض
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          {/* إدارة خطط الاشتراك للأدمن (/admin/subscription-plans) */}
          {activeNav === 'subscriptions' && (
            <section className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-5 text-right">
              <h2 className="text-lg font-extrabold text-black">
                إدارة خطط الاشتراك (/admin/subscription-plans)
              </h2>

              <form
                onSubmit={handleCreatePlan}
                className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <input
                  type="text"
                  required
                  value={planForm.name}
                  onChange={(e) =>
                    setPlanForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="اسم الخطة (Monthly Plan)"
                  className="rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={planForm.description}
                  onChange={(e) =>
                    setPlanForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="وصف الخطة"
                  className="rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="number"
                  step="0.01"
                  required
                  value={planForm.monthlyPrice}
                  onChange={(e) =>
                    setPlanForm((prev) => ({
                      ...prev,
                      monthlyPrice: e.target.value,
                    }))
                  }
                  placeholder="السعر الشهري"
                  className="rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={isCreatingPlan}
                  className="py-2.5 px-4 rounded-xl bg-brand-pink hover:bg-brand-pink-dark text-white font-extrabold text-sm"
                >
                  {isCreatingPlan ? 'جاري الإضافة...' : 'إضافة خطة'}
                </button>
              </form>

              <div className="space-y-2.5 pt-2">
                {adminPlans.map((plan) => {
                  const pid = plan.id ?? plan.subscriptionPlanId;
                  return (
                    <div
                      key={pid}
                      className="rounded-2xl bg-[#fff9f2] border border-black/[0.04] p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-extrabold text-black">
                          #{pid} — {plan.name} (
                          {Number(plan.monthlyPrice ?? plan.price ?? 0)} ل.س)
                        </p>
                        <p className="text-xs text-neutral-500">
                          {plan.description || '—'} • الحالة:{' '}
                          {plan.isActive === false ? 'غير مفعلة' : 'مفعلة'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickPriceBump(plan)}
                          className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-white border border-neutral-200 hover:border-brand-pink"
                        >
                          تعديل (+5)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeactivatePlan(plan)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-red-50 text-[#b4233c] hover:bg-red-100"
                        >
                          <PowerOff className="w-3.5 h-3.5" />
                          <span>إلغاء التفعيل</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* جدول جميع المنتجات بالنظام (GET /admin/products + DELETE /admin/products/:id) */}
          {activeNav === 'inventory' && (
            <section className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-4 text-right">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-black">
                  جميع المنتجات في قاعدة البيانات ({allProducts.length})
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 text-xs font-bold text-neutral-400">
                      <th className="py-3 pr-2">#</th>
                      <th className="py-3">الاسم</th>
                      <th className="py-3">المقاس</th>
                      <th className="py-3">السعر</th>
                      <th className="py-3">الحالة</th>
                      <th className="py-3 pl-2 text-left">إلغاء تفعيل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {allProducts.map((p) => {
                      const id = p.productId ?? p.id;
                      const badge =
                        p.status === 'Approved'
                          ? 'bg-[#c9f3e2] text-[#0f5132]'
                          : p.status === 'Rejected'
                          ? 'bg-[#ffe4e8] text-[#b4233c]'
                          : 'bg-[#fff1df] text-[#7a4b1e]';
                      return (
                        <tr key={id}>
                          <td className="py-3 pr-2 text-xs text-neutral-400">
                            {id}
                          </td>
                          <td className="py-3 font-extrabold text-black">
                            {p.name}
                          </td>
                          <td className="py-3 text-neutral-600">{p.size}</td>
                          <td className="py-3 font-bold">
                            {Number(p.price || 0)} ل.س
                          </td>
                          <td className="py-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${badge}`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3 pl-2 text-left">
                            <button
                              type="button"
                              onClick={() => handleSoftDelete(p)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold bg-red-50 text-red-600 hover:bg-red-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>حذف</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}