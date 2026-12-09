import React, { useState, useMemo, useEffect } from 'react';
import { RotateCcw, CheckCircle2, X } from 'lucide-react';
import patternBg from '../../assets/images/auth-bg.jpg';
import StoreNavbar from '../../components/store/StoreNavbar';
import ProductCard from '../../components/store/ProductCard';
import ProductActionModal from '../../components/store/ProductActionModal';
import SubscriptionPlansSection from '../../components/store/SubscriptionPlansSection';
import CartDrawer from '../../components/store/CartDrawer';
import MySwapsDrawer from '../../components/store/MySwapsDrawer';
import AiChatWidget from '../../components/store/AiChatWidget';

import Button from '../../components/common/Button';
import {
  PRODUCTS,
  CATEGORY_TABS,
  CATEGORY_FILTERS,
  AGE_SIZE_FILTERS,
  GENDER_FILTERS,
  HYGIENE_FILTERS,
} from '../../data/productsData';
import {
  createExchangeOrder,
  getUserToken,
} from '../../services/ordersAndSubscriptionsService';
import {
  getUserPoints,
  subscribeToPointsChange,
} from '../../utils/pointsManager';

const CART_STORAGE_KEY = 'rekids_purchase_cart';
const SWAPS_STORAGE_KEY = 'rekids_user_swaps';
const ADMIN_IMAGES_STORAGE_KEY = 'rekids_admin_product_images';

function mapApiProductToStoreCard(apiProd, index) {
  let savedImages = {};
  try {
    savedImages = JSON.parse(
      localStorage.getItem(ADMIN_IMAGES_STORAGE_KEY) || '{}'
    );
  } catch {
    savedImages = {};
  }

  const fallbackSample = PRODUCTS[index % PRODUCTS.length] || PRODUCTS[0];
  const rawId = apiProd.productId ?? apiProd.id ?? `api-${index}-${Date.now()}`;
  const title = apiProd.name || apiProd.title || 'قطعة أطفال معقمة';
  const customImage =
    apiProd.imageUrl ||
    apiProd.image ||
    savedImages[title] ||
    fallbackSample?.image;

  return {
    id: rawId,
    title,
    description: apiProd.description || 'قطعة قطنية مريحة ومعقمة بعناية',
    type: 'buy',
    badge: 'للبيع',
    badgeText: 'للبيع',
    badgeTone: 'pink',
    ctaLabel: 'أضف للسلة',
    price: Number(apiProd.price) || 0,
    currency: 'ل.س',
    size: apiProd.size || '4Y',
    ageGroup: apiProd.size || '3-4 سنوات',
    gender: apiProd.gender || 'للجنسين',
    condition: 'كالجديد تماماً',
    sterilization: 'تعقيم طبي موثق بالبخار',
    image: customImage,
  };
}

export default function ProductsPage({
  onGoHome,
  onOpenProfile,
  onGoSell,
  onProceedToCheckout,
  cartItems: externalCartItems,
  setCartItems: setExternalCartItems,
  swapsList: externalSwapsList,
  setSwapsList: setExternalSwapsList,
}) {
  const [activeTab, setActiveTab] = useState('all');

  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');
  const [selectedAgeSize, setSelectedAgeSize] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedHygiene, setSelectedHygiene] = useState('');

  const [remoteProducts, setRemoteProducts] = useState([]);
  const [activeModalProduct, setActiveModalProduct] = useState(null);

  const [localCartItems, setLocalCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const cartItems = externalCartItems ?? localCartItems;
  const setCartItems = setExternalCartItems ?? setLocalCartItems;

  const [localSwaps, setLocalSwaps] = useState(() => {
    try {
      const saved = localStorage.getItem(SWAPS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const swapsList = externalSwapsList ?? localSwaps;
  const setSwapsList = setExternalSwapsList ?? setLocalSwaps;

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSwapsOpen, setIsSwapsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const [userPoints, setUserPoints] = useState(() => getUserPoints());

  useEffect(() => {
    return subscribeToPointsChange((updatedPoints) => {
      setUserPoints(updatedPoints);
    });
  }, []);

  const computedPointsDiscount =
    userPoints > 0 ? Math.min(30, Math.floor(userPoints / 4)) : 0;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = getUserToken();
        const res = await fetch('/api/products', {
          headers: {
            'ngrok-skip-browser-warning': 'true',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => null);
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.items)
          ? data.items
          : [];

        if (active && list.length > 0) {
          const approvedOnly = list.filter(
            (p) => !p.status || p.status === 'Approved'
          );
          setRemoteProducts(approvedOnly.map(mapApiProductToStoreCard));
        }
      } catch {
        // الإبقاء على المنتجات الافتراضية في حال تعذر الاتصال
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem(SWAPS_STORAGE_KEY, JSON.stringify(swapsList));
  }, [swapsList]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleResetFilters = () => {
    setActiveTab('all');
    setSelectedCategoryFilter('');
    setSelectedAgeSize('');
    setSelectedGender('');
    setSelectedHygiene('');
  };

  const allCombinedProducts = useMemo(() => {
    const merged = [...remoteProducts];
    for (const staticItem of PRODUCTS) {
      const exists = merged.some(
        (m) =>
          String(m.id) === String(staticItem.id) ||
          m.title.trim() === staticItem.title.trim()
      );
      if (!exists) {
        merged.push(staticItem);
      }
    }
    return merged;
  }, [remoteProducts]);

  const filteredProducts = useMemo(() => {
    return allCombinedProducts.filter((product) => {
      if (activeTab !== 'all' && product.type !== activeTab) return false;

      if (selectedCategoryFilter) {
        if (
          selectedCategoryFilter.includes('بوكسات التبديل') &&
          product.type !== 'swap'
        )
          return false;
        if (
          selectedCategoryFilter.includes('ملابس للبيع') &&
          product.type !== 'buy'
        )
          return false;
        if (
          selectedCategoryFilter.includes('ملابس مناسبات') &&
          product.type !== 'rent'
        )
          return false;
      }

      if (selectedAgeSize) {
        const matchesAge = product.ageGroup === selectedAgeSize;
        const matchesSize = product.size === selectedAgeSize;
        if (!matchesAge && !matchesSize) return false;
      }

      if (selectedGender && product.gender !== selectedGender) return false;

      if (selectedHygiene) {
        if (
          selectedHygiene.includes('تعقيم') &&
          !product.sterilization.includes('تعقيم') &&
          !product.sterilization.includes('معقم')
        ) {
          return false;
        }
        if (
          selectedHygiene.includes('كالجديد') &&
          !product.condition.includes('الجديد')
        ) {
          return false;
        }
      }

      return true;
    });
  }, [
    allCombinedProducts,
    activeTab,
    selectedCategoryFilter,
    selectedAgeSize,
    selectedGender,
    selectedHygiene,
  ]);

  const handleOpenProductModal = (product) => {
    setActiveModalProduct(product);
  };

  const handleConfirmSwap = async (product, selectedSize) => {
    const newSwap = {
      swapOrderId: `${product.id}-${Date.now()}`,
      productId: product.id,
      title: product.title,
      image: product.image,
      selectedSize,
    };
    setSwapsList((prev) => [newSwap, ...prev]);

    try {
      await createExchangeOrder({
        childId: 1,
        productId: Number(product.id) || 1,
        oldProductId: Number(product.id) || 1,
        quantity: 1,
        reason: `Swap request (${selectedSize || product.size || 'Standard'})`,
        notes: 'Exchange order from Rekids store',
      });
    } catch {
      // يبقى التبديل مضافاً محلياً
    }

    showToast(`تم تأكيد طلب تبديل «${product.title}» وإضافته إلى تبديلاتي.`);
  };

  const handleConfirmBuy = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    showToast(`تمت إضافة «${product.title}» إلى سلة المشتريات.`);
  };

  const handleConfirmRent = (product, rentalDetails) => {
    const rentalCartId = `${product.id}-${rentalDetails.startDate}-${rentalDetails.endDate}`;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === rentalCartId);
      if (existing) {
        return prev.map((item) =>
          item.id === rentalCartId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          ...product,
          id: rentalCartId,
          price: rentalDetails.totalCost,
          rentalDateRange: rentalDetails.formattedRange,
          rentalDates: {
            startDate: rentalDetails.startDate,
            endDate: rentalDetails.endDate,
          },
          quantity: 1,
        },
      ];
    });
    showToast(
      `تم تأكيد حجز «${product.title}» (${rentalDetails.formattedRange}) وإضافته للسلة.`
    );
  };

  const totalCartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const handleSelectPlan = (plan) => {
    const payload = {
      type: 'plan',
      title: plan?.name || 'اشتراك باقة شهرية',
      total: Number(plan?.price) || 0,
      details: `${plan?.description || ''} (${plan?.period || 'شهرياً'})`,
    };
    onProceedToCheckout?.(payload);
  };

  const handleCheckout = (summary = {}) => {
    const subtotal = cartItems.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * item.quantity,
      0
    );
    const discount = summary?.discount ?? 0;
    const total = summary?.total ?? Math.max(0, subtotal - discount);

    setIsCartOpen(false);
    onProceedToCheckout?.({
      type: 'cart',
      title: `سلة المشتريات (${totalCartCount} قطع)`,
      total,
      details:
        discount > 0
          ? `تم تطبيق خصم النقاط بقيمة ${discount} ل.س`
          : 'دفع مباشر عبر شام كاش',
    });
  };

  const handleUpdateQty = (id, nextQty) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: nextQty } : item))
    );
  };

  const handleRemoveItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRemoveSwap = (swapOrderId) => {
    setSwapsList((prev) =>
      prev.filter((item) => item.swapOrderId !== swapOrderId)
    );
    showToast('تم إلغاء طلب التبديل.');
  };

  return (
    <div dir="rtl" className="min-h-screen bg-brand-cream text-brand-ink relative">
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
          activeNav="store"
          points={userPoints}
          cartCount={totalCartCount}
          swapsCount={swapsList.length}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenSwaps={() => setIsSwapsOpen(true)}
          onGoHome={onGoHome}
          onGoStore={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          onGoSell={onGoSell}
          onOpenProfileNotice={onOpenProfile}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 md:pt-24 pb-16">
          <div className="mb-7 space-y-2 text-right">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-black leading-[1.35]">
              تصفحي الصناديق والملابس المعقمة
            </h1>
            <p className="text-neutral-600 text-sm sm:text-base max-w-3xl leading-[1.8]">
              اختاري ما يناسب طفلك اليوم: تبديل ضمن باقتك، شراء بأسعار مخفضة، أو
              استئجار للمناسبات.
            </p>
          </div>

          <div className="lg:hidden space-y-3 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORY_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
                      isActive
                        ? 'bg-brand-pink text-white'
                        : 'bg-white text-neutral-600 border border-neutral-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-neutral-500">المقاس:</span>
              {AGE_SIZE_FILTERS.slice(0, 3).map((age) => {
                const active = selectedAgeSize === age;
                return (
                  <button
                    key={age}
                    type="button"
                    onClick={() =>
                      setSelectedAgeSize((prev) => (prev === age ? '' : age))
                    }
                    className={`px-3 py-1 rounded-full font-bold border transition-colors ${
                      active
                        ? 'bg-brand-mint text-brand-ink border-brand-mint'
                        : 'bg-white text-neutral-600 border-neutral-200'
                    }`}
                  >
                    {age}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="hidden lg:block lg:col-span-3 bg-white/95 rounded-[24px] p-5 shadow-[0_6px_24px_rgba(0,0,0,0.03)] border border-black/[0.04] space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <span className="font-extrabold text-base text-black">
                  تصفية النتائج
                </span>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-pink hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة ضبط</span>
                </button>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-sm font-extrabold text-black">الفئة</h2>
                <div className="space-y-2">
                  {CATEGORY_FILTERS.map((cat) => (
                    <label
                      key={cat}
                      className="flex items-center gap-2.5 text-xs sm:text-sm text-neutral-600 cursor-pointer leading-relaxed"
                    >
                      <input
                        type="radio"
                        name="categoryFilter"
                        checked={selectedCategoryFilter === cat}
                        onChange={() =>
                          setSelectedCategoryFilter((prev) =>
                            prev === cat ? '' : cat
                          )
                        }
                        className="accent-brand-pink w-4 h-4"
                      />
                      <span>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-neutral-100">
                <h2 className="text-sm font-extrabold text-black">
                  العمر / المقاس
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {AGE_SIZE_FILTERS.map((age) => {
                    const active = selectedAgeSize === age;
                    return (
                      <button
                        key={age}
                        type="button"
                        onClick={() =>
                          setSelectedAgeSize((prev) =>
                            prev === age ? '' : age
                          )
                        }
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                          active
                            ? 'bg-brand-pink text-white border-brand-pink'
                            : 'bg-brand-cream/70 text-brand-ink border-transparent hover:border-brand-pink/40'
                        }`}
                      >
                        {age}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-neutral-100">
                <h2 className="text-sm font-extrabold text-black">الجنس</h2>
                <div className="flex flex-wrap gap-2">
                  {GENDER_FILTERS.map((gender) => {
                    const active = selectedGender === gender;
                    return (
                      <button
                        key={gender}
                        type="button"
                        onClick={() =>
                          setSelectedGender((prev) =>
                            prev === gender ? '' : gender
                          )
                        }
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                          active
                            ? 'bg-brand-mint text-brand-ink border-brand-mint'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand-mint'
                        }`}
                      >
                        {gender}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-neutral-100">
                <h2 className="text-sm font-extrabold text-black">
                  الحالة والتعقيم
                </h2>
                <div className="space-y-2">
                  {HYGIENE_FILTERS.map((item) => (
                    <label
                      key={item}
                      className="flex items-center gap-2.5 text-xs sm:text-sm text-neutral-600 cursor-pointer leading-relaxed"
                    >
                      <input
                        type="checkbox"
                        checked={selectedHygiene === item}
                        onChange={() =>
                          setSelectedHygiene((prev) =>
                            prev === item ? '' : item
                          )
                        }
                        className="accent-brand-mint rounded w-4 h-4"
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            </aside>

            <div className="lg:col-span-9 space-y-5">
              <div className="hidden lg:flex flex-wrap items-center gap-2 bg-white/95 p-2 rounded-2xl shadow-[0_4px_18px_rgba(0,0,0,0.03)] border border-black/[0.04]">
                {CATEGORY_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors ${
                        isActive
                          ? 'bg-brand-pink text-white shadow-2xs'
                          : 'text-neutral-600 hover:bg-brand-cream'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-white/95 rounded-[24px] p-10 text-center space-y-3 border border-black/[0.04]">
                  <p className="font-extrabold text-lg text-black">
                    لا توجد منتجات مطابقة للفلاتر الحالية
                  </p>
                  <p className="text-sm text-neutral-500">
                    جرّبي إعادة ضبط الفلاتر لعرض جميع الصناديق والملابس المتاحة.
                  </p>
                  <Button variant="pink" size="sm" onClick={handleResetFilters}>
                    <Button.Text>إعادة ضبط الفلاتر</Button.Text>
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product}>
                      <ProductCard.Media />
                      <ProductCard.Body />
                      <ProductCard.Footer onAction={handleOpenProductModal} />
                    </ProductCard>
                  ))}
                </div>
              )}
            </div>
          </div>

          <SubscriptionPlansSection
            onSelectPlan={handleSelectPlan}
            onNotify={showToast}
          />
        </main>

        <ProductActionModal
          product={activeModalProduct}
          onClose={() => setActiveModalProduct(null)}
          onConfirmSwap={handleConfirmSwap}
          onConfirmBuy={handleConfirmBuy}
          onConfirmRent={handleConfirmRent}
        />

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cartItems}
          userPoints={userPoints}
          pointsDiscountValue={computedPointsDiscount}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onCheckout={handleCheckout}
          onNotify={showToast}
        />

        <MySwapsDrawer
          isOpen={isSwapsOpen}
          onClose={() => setIsSwapsOpen(false)}
          swaps={swapsList}
          onRemoveSwap={handleRemoveSwap}
        />

        {toastMessage && (
          <div className="fixed bottom-5 left-5 z-50 bg-white border border-brand-mint/40 shadow-lg rounded-2xl px-4 py-3 flex items-center gap-2.5 max-w-sm">
            <CheckCircle2 className="w-5 h-5 text-brand-mint-dark shrink-0" />
            <p className="text-xs sm:text-sm font-bold text-brand-ink flex-1 leading-relaxed">
              {toastMessage}
            </p>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="إغلاق التنبيه"
              className="text-neutral-400 hover:text-brand-ink"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <AiChatWidget />
      </div>
    </div>
  );
}