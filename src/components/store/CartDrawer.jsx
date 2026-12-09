import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  X,
  Trash2,
  Plus,
  Minus,
  Calendar,
  Check,
  ArrowLeft,
  Coins,
} from 'lucide-react';

import {
  createOrder,
  getUserToken,
} from '../../services/ordersAndSubscriptionsService';
import { deductUserPoints } from '../../utils/pointsManager';

const LOCAL_ORDERS_KEY = 'rekids_local_orders';

function saveLocalOrderRecord(record) {
  try {
    const prev = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
    const next = [record, ...(Array.isArray(prev) ? prev : [])];
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(next));
  } catch {
    // تجاهل في حال تعذر الوصول للتخزين المحلي
  }
}

async function fetchChildrenForCart() {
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
      // تجاهل
    }
  }
  return [];
}

export default function CartDrawer({
  isOpen,
  onClose,
  items = [],
  userPoints = 120,
  pointsDiscountValue = 30,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onNotify,
}) {
  const [usePointsDiscount, setUsePointsDiscount] = useState(true);
  const [notes, setNotes] = useState('');
  const [childrenList, setChildrenList] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetchChildrenForCart().then((list) => {
      if (!active) return;
      setChildrenList(list);
      if (list.length > 0) {
        const firstId = list[0].id ?? list[0].childId;
        if (firstId) setSelectedChildId(String(firstId));
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * item.quantity,
    0
  );

  const canApplyPoints = userPoints > 0 && subtotal > 0;
  const appliedDiscount =
    canApplyPoints && usePointsDiscount
      ? Math.min(pointsDiscountValue, subtotal)
      : 0;

  const pointsToDeduct =
    appliedDiscount > 0 ? Math.min(userPoints, Math.max(10, appliedDiscount * 4)) : 0;

  const finalTotal = Math.max(0, subtotal - appliedDiscount);

  const applyPointsDeductionIfNeeded = () => {
    if (pointsToDeduct > 0) {
      deductUserPoints(pointsToDeduct);
    }
  };

  const handleConfirmCheckout = async () => {
    if (items.length === 0 || isSubmittingOrder) return;

    const resolvedChildId = Number(selectedChildId) || 1;
    const hasRental = items.some(
      (item) => item.type === 'rent' || Boolean(item.rentalDateRange)
    );
    const orderType = hasRental ? 'Rental' : 'Purchase';

    const orderItems = items.map((item) => {
      const numericProductId = Number(String(item.id).split('-')[0]) || 1;
      const baseItem = {
        productId: numericProductId,
        childId: resolvedChildId,
        quantity: Number(item.quantity) || 1,
      };

      if (
        orderType === 'Rental' &&
        item.rentalDates?.startDate &&
        item.rentalDates?.endDate
      ) {
        return {
          ...baseItem,
          startDate: new Date(item.rentalDates.startDate).toISOString(),
          endDate: new Date(item.rentalDates.endDate).toISOString(),
        };
      }

      return baseItem;
    });

    const itemsSummary = items
      .map((i) => `${i.title} (×${i.quantity})`)
      .join('، ');

    setIsSubmittingOrder(true);
    try {
      const createdOrder = await createOrder({
        orderType,
        notes: notes.trim() || 'Order from Rekids store',
        items: orderItems,
      });

      const resolvedOrderId =
        createdOrder?.id ?? createdOrder?.orderId ?? `ORD-${Date.now()}`;

      saveLocalOrderRecord({
        id: resolvedOrderId,
        orderType,
        status: createdOrder?.status || 'Pending',
        notes: notes.trim() || `${itemsSummary} — ${finalTotal} ل.س`,
        total: finalTotal,
        createdAt: new Date().toISOString(),
      });

      applyPointsDeductionIfNeeded();

      onNotify?.(
        createdOrder?.message || 'تم تسجيل الطلب بنجاح، جاري الانتقال للدفع...',
        'success'
      );

      onCheckout?.({
        subtotal,
        discount: appliedDiscount,
        total: finalTotal,
        usedPoints: pointsToDeduct,
        orderId: resolvedOrderId,
        orderType,
      });
    } catch (err) {
      const fallbackOrderId = `ORD-${Date.now()}`;

      saveLocalOrderRecord({
        id: fallbackOrderId,
        orderType,
        status: 'Pending',
        notes: notes.trim() || `${itemsSummary} — ${finalTotal} ل.س`,
        total: finalTotal,
        createdAt: new Date().toISOString(),
      });

      applyPointsDeductionIfNeeded();

      onNotify?.(
        err?.message || 'تم حفظ الطلب محلياً وجاري الانتقال للدفع...',
        'error'
      );

      onCheckout?.({
        subtotal,
        discount: appliedDiscount,
        total: finalTotal,
        usedPoints: pointsToDeduct,
        orderId: fallbackOrderId,
        orderType,
      });
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[1px] flex justify-end"
      onClick={onClose}
    >
      <aside
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[390px] sm:max-w-[410px] bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-left duration-200"
      >
        {/* ترويسة السلة */}
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-pink/15 text-brand-pink flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-black">
              سلة المشتريات ({totalItemsCount})
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200/80 text-neutral-600 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* قائمة المنتجات داخل السلة */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-white">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-brand-cream text-brand-pink flex items-center justify-center">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="font-extrabold text-base text-black">
                سلة المشتريات فارغة حالياً
              </p>
              <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
                أضيفي القطع التي ترغبين بشرائها أو حجزها من المتجر وستظهر هنا.
              </p>
            </div>
          ) : (
            <>
              {items.map((item) => {
                const itemTotal = (Number(item.price) || 0) * item.quantity;
                return (
                  <div
                    key={item.id}
                    className="bg-[#fff9f2] rounded-[22px] p-3.5 border border-black/[0.04] flex items-center gap-3"
                  >
                    <div className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-2xl bg-white overflow-hidden shrink-0 border border-black/[0.04]">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 text-right space-y-1">
                      <h3 className="text-xs sm:text-sm font-extrabold text-black truncate">
                        {item.title}
                      </h3>

                      <p className="text-[11px] font-semibold text-neutral-500">
                        المقاس: {item.size || '—'}
                      </p>

                      {item.rentalDateRange && (
                        <div className="inline-flex items-center gap-1 bg-[#d8f5ea] text-[#136f4b] px-2 py-0.5 rounded-lg text-[10px] font-extrabold">
                          <Calendar className="w-3 h-3 shrink-0" />
                          <span>{item.rentalDateRange}</span>
                        </div>
                      )}

                      <p className="text-xs sm:text-sm font-extrabold text-black pt-0.5">
                        {itemTotal} {item.currency || 'ل.س'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="inline-flex items-center bg-white rounded-full border border-neutral-200/80 px-1.5 py-1 shadow-2xs">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty?.(item.id, item.quantity + 1)
                          }
                          aria-label="زيادة الكمية"
                          className="w-5 h-5 flex items-center justify-center text-neutral-600 hover:text-brand-pink transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>

                        <span className="px-2 text-xs font-extrabold text-black select-none">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty?.(item.id, item.quantity - 1)
                          }
                          aria-label="إنقاص الكمية"
                          className="w-5 h-5 flex items-center justify-center text-neutral-600 hover:text-brand-pink transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem?.(item.id)}
                        aria-label="حذف المنتج"
                        className="w-7 h-7 rounded-xl bg-white border border-red-100 text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {childrenList.length > 0 && (
                <div className="text-right space-y-1">
                  <label className="block text-[11px] font-extrabold text-neutral-600">
                    الطفل المرتبط بالطلب
                  </label>
                  <select
                    value={selectedChildId}
                    onChange={(e) => setSelectedChildId(e.target.value)}
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3 py-2 text-xs font-bold focus:bg-white focus:outline-none focus:border-brand-pink"
                  >
                    {childrenList.map((child) => {
                      const cid = child.id ?? child.childId;
                      return (
                        <option key={cid} value={cid}>
                          {child.name || child.fullName || `طفل #${cid}`}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              <div className="text-right space-y-1">
                <label className="block text-[11px] font-extrabold text-neutral-600">
                  ملاحظات الطلب (اختياري)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ملاحظة للتوصيل..."
                  className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:border-brand-pink"
                />
              </div>
            </>
          )}
        </div>

        {/* القسم السفلي: خصم النقاط + الإجمالي + إتمام الطلب */}
        <div className="p-4 sm:p-5 bg-[#fff9f2] border-t border-black/[0.05] space-y-4 shrink-0">
          {canApplyPoints && (
            <button
              type="button"
              onClick={() => setUsePointsDiscount((prev) => !prev)}
              className={`w-full rounded-2xl p-3.5 border text-right flex items-center justify-between gap-3 transition-all ${
                usePointsDiscount
                  ? 'bg-[#c9f3e2] border-[#8ce0bf]'
                  : 'bg-white border-neutral-200 opacity-80'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white/85 text-[#136f4b] flex items-center justify-center shrink-0">
                  <Coins className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#0f5132]">
                    استخدام رصيدك: {userPoints} نقطة
                  </p>
                  <p className="text-[11px] font-bold text-[#198754] mt-0.5">
                    خصم فوري بقيمة {pointsDiscountValue} ل.س
                  </p>
                </div>
              </div>

              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  usePointsDiscount
                    ? 'bg-[#157347] text-white'
                    : 'bg-neutral-200 text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </span>
            </button>
          )}

          <div className="flex items-center justify-between px-1">
            <span className="text-sm sm:text-base font-extrabold text-black">
              الإجمالي
            </span>
            <span className="text-lg sm:text-xl font-extrabold text-black">
              {finalTotal} ل.س
            </span>
          </div>

          <button
            type="button"
            disabled={items.length === 0 || isSubmittingOrder}
            onClick={handleConfirmCheckout}
            className="w-full py-3.5 px-5 rounded-full bg-brand-pink hover:bg-brand-pink-dark disabled:opacity-50 text-white font-extrabold text-sm sm:text-base shadow-md shadow-brand-pink/25 flex items-center justify-center gap-2 transition-all"
          >
            <span>
              {isSubmittingOrder ? 'جاري تسجيل الطلب...' : 'إتمام طلب الشراء'}
            </span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </div>
  );
}