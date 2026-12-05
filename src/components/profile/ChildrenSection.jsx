import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Baby,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  RefreshCw,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import Button from '../common/Button';
import {
  useChildrenList,
  useChildDetails,
  useAddChild,
  useUpdateChild,
  useDeleteChild,
} from '../../hooks/useProfileAndChildren';

const INITIAL_FORM = {
  fullName: '',
  birthDate: '',
  gender: 'Male',
  size: '',
  preferences: '',
};

const QUICK_SIZES = ['0-6M', '1Y', '2Y', '3Y', '4Y', '5Y', '6Y'];
const DEFAULT_PREF_TAGS = [
  'قطن مريح 100%',
  'ألوان باستيل',
  'ملابس رسمية',
  'أطقم رياضية',
];

function computeAgeLabel(birthDateStr) {
  if (!birthDateStr) return 'سنتان';
  const birth = new Date(birthDateStr);
  if (Number.isNaN(birth.getTime())) return birthDateStr;
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    years--;
  }
  if (years <= 0) return 'أقل من سنة';
  if (years === 1) return 'سنة واحدة';
  if (years === 2) return 'سنتان';
  return `${years} سنوات`;
}

export default function ChildrenSection({ onNotify }) {
  const {
    data: children = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useChildrenList();

  const addMutation = useAddChild();
  const updateMutation = useUpdateChild();
  const deleteMutation = useDeleteChild();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingChild, setEditingChild] = useState(null);
  const [formState, setFormState] = useState(INITIAL_FORM);
  const [inspectedChildId, setInspectedChildId] = useState(null);
  const [selectedQuickSizeForChild, setSelectedQuickSizeForChild] = useState({});

  const {
    data: inspectedChild,
    isLoading: isLoadingDetails,
    isError: isDetailsError,
    error: detailsError,
  } = useChildDetails(inspectedChildId);

  const openAddModal = () => {
    setEditingChild(null);
    setFormState(INITIAL_FORM);
    setIsFormOpen(true);
  };

  const openEditModal = (child) => {
    const id = child.childId ?? child.id;
    setEditingChild({ ...child, _resolvedId: id });
    setFormState({
      fullName: child.fullName || '',
      birthDate: child.birthDate ? child.birthDate.slice(0, 10) : '',
      gender: child.gender || 'Male',
      size: child.size || '',
      preferences: child.preferences || '',
    });
    setIsFormOpen(true);
  };

  const handleQuickSizeSwap = async (child) => {
    const id = child.childId ?? child.id;
    const nextSize =
      selectedQuickSizeForChild[id] ||
      (child.size === '4Y' ? '5Y' : child.size || '4Y');
    try {
      const res = await updateMutation.mutateAsync({
        childId: id,
        payload: { size: nextSize },
      });
      onNotify?.(
        res?.message || `تم استبدال المقاس إلى ${nextSize} بنجاح`,
        'success'
      );
    } catch (err) {
      onNotify?.(err?.message || 'تعذّر استبدال المقاس.', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formState.fullName.trim()) {
      onNotify?.('يرجى إدخال اسم الطفل.', 'error');
      return;
    }

    try {
      if (editingChild) {
        const res = await updateMutation.mutateAsync({
          childId: editingChild._resolvedId,
          payload: {
            fullName: formState.fullName.trim(),
            birthDate: formState.birthDate || undefined,
            gender: formState.gender || undefined,
            size: formState.size.trim() || undefined,
            preferences: formState.preferences.trim() || undefined,
          },
        });
        onNotify?.(res?.message || 'تم تعديل بيانات الطفل بنجاح', 'success');
      } else {
        const res = await addMutation.mutateAsync({
          fullName: formState.fullName.trim(),
          birthDate: formState.birthDate,
          gender: formState.gender,
          size: formState.size.trim(),
          preferences: formState.preferences.trim(),
        });
        onNotify?.(res?.message || 'تمت إضافة الطفل بنجاح', 'success');
      }

      setIsFormOpen(false);
      setEditingChild(null);
      setFormState(INITIAL_FORM);
    } catch (err) {
      onNotify?.(err?.message || 'حدث خطأ أثناء حفظ بيانات الطفل.', 'error');
    }
  };

  const handleDelete = async (child) => {
    const id = child.childId ?? child.id;
    try {
      const res = await deleteMutation.mutateAsync(id);
      if (inspectedChildId === id) {
        setInspectedChildId(null);
      }
      onNotify?.(res?.message || 'تم حذف الطفل بنجاح', 'success');
    } catch (err) {
      onNotify?.(err?.message || 'تعذّر حذف الطفل.', 'error');
    }
  };

  const isSubmitting = addMutation.isPending || updateMutation.isPending;

  return (
    <section className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.04)] border border-black/[0.04] space-y-5">
      {/* ترويسة القسم مع زر إضافة طفل */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#ffe4e8] text-[#c84b63] flex items-center justify-center shrink-0">
            <Baby className="w-5 h-5" />
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-black">
                ملف طفلي والأطفال
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#fff4e6] text-brand-ink border border-black/[0.05]">
                {children.length}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
              حدّثي المقاس والذوق المفضل لنختار لكِ الصندوق الأنسب دائماً.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            aria-label="تحديث قائمة الأطفال"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#fff4e6] text-brand-ink hover:bg-[#ffe4e8]/60 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#c84b63]" />
            <span className="hidden sm:inline">تحديث</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-brand-pink hover:bg-brand-pink-dark text-white shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة طفل</span>
          </button>
        </div>
      </div>

      {/* حالات العرض */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="h-44 rounded-2xl bg-[#fff9f2] animate-pulse" />
        </div>
      ) : isError ? (
        <div className="bg-red-50/90 border border-brand-pink/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#8a1c31]">
            <AlertCircle className="w-4 h-4 text-brand-pink shrink-0" />
            <span>
              تعذّر جلب قائمة الأطفال (GET /children):{' '}
              {error?.message || 'خطأ في الاتصال'}
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <Button.Text>إعادة المحاولة</Button.Text>
          </Button>
        </div>
      ) : children.length === 0 ? (
        <div className="bg-[#fff9f2] rounded-2xl p-7 text-center space-y-3 border border-dashed border-brand-pink/35">
          <div className="w-12 h-12 rounded-2xl bg-[#ffe4e8] text-[#c84b63] flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <p className="font-extrabold text-base text-black">
            لا يوجد أطفال مضافون بعد
          </p>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto leading-relaxed">
            أضيفي بيانات طفلك الآن لتحديد العمر، المقاس الحالي، والذوق المفضل
            بسهولة.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-brand-pink hover:bg-brand-pink-dark text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة طفل</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {children.map((child, idx) => {
            const childId = child.childId ?? child.id ?? idx;
            const prefTags = child.preferences
              ? child.preferences
                  .split(/[,،|]/)
                  .map((t) => t.trim())
                  .filter(Boolean)
              : DEFAULT_PREF_TAGS;

            const activeQuickSize =
              selectedQuickSizeForChild[childId] ?? child.size ?? '4Y';

            return (
              <div
                key={childId}
                className="bg-[#fff9f2] rounded-2xl p-4 sm:p-6 border border-black/[0.04] space-y-4"
              >
                {/* صف اسم الطفل + زر استبدال المقاس بنقرة + أزرار التحكم */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center justify-between sm:justify-start gap-2.5">
                    <h3 className="text-base sm:text-lg font-extrabold text-black">
                      ملف طفلي — {child.fullName}
                    </h3>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-neutral-500 border border-black/[0.04]">
                      {child.gender === 'Female' ? 'أنثى' : 'ذكر'} #{childId}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={updateMutation.isPending}
                      onClick={() => handleQuickSizeSwap(child)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-brand-pink hover:bg-brand-pink-dark text-white shadow-2xs transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>استبدال المقاس بنقرة</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setInspectedChildId(childId)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-white text-brand-ink border border-neutral-200 hover:border-brand-mint transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5 text-brand-mint-dark" />
                      <span>تفاصيل</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(child)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-white text-brand-ink border border-neutral-200 hover:border-brand-pink transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 text-brand-pink" />
                      <span>تعديل</span>
                    </button>

                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => handleDelete(child)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-white text-red-600 border border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                </div>

                {/* الحقول الثلاثة: العمر، الطول/الميلاد، المقاس الحالي */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-right">
                  <div>
                    <label className="block text-xs font-bold text-neutral-500 mb-1">
                      العمر
                    </label>
                    <div className="bg-white rounded-xl border border-neutral-200/80 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-black">
                      {computeAgeLabel(child.birthDate)}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-500 mb-1">
                      تاريخ الميلاد / الطول
                    </label>
                    <div className="bg-white rounded-xl border border-neutral-200/80 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-black">
                      {child.birthDate || '92 سم'}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-500 mb-1">
                      المقاس الحالي
                    </label>
                    <div className="bg-white rounded-xl border border-neutral-200/80 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-black flex items-center justify-between gap-2">
                      <span>{child.size || '—'}</span>
                      <select
                        aria-label="اختيار مقاس سريع"
                        value={activeQuickSize}
                        onChange={(e) =>
                          setSelectedQuickSizeForChild((prev) => ({
                            ...prev,
                            [childId]: e.target.value,
                          }))
                        }
                        className="text-[11px] font-extrabold bg-[#fff9f2] border border-neutral-200 rounded-lg px-2 py-0.5 text-brand-ink focus:outline-none"
                      >
                        {QUICK_SIZES.map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* الذوق المفضل (شرائح ألوان ناعمة كما في التصميم) */}
                <div className="space-y-2 pt-1 text-right">
                  <span className="block text-xs font-bold text-neutral-500">
                    الذوق المفضل
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {prefTags.map((tag, i) => {
                      const tagStyle =
                        i === 0
                          ? 'bg-[#ffe4e8] text-[#b4233c]'
                          : i === 1
                          ? 'bg-[#fff1df] text-[#7a4b1e]'
                          : 'bg-white text-neutral-700 border border-neutral-200';
                      return (
                        <span
                          key={`${tag}-${i}`}
                          className={`px-3 py-1 rounded-full text-xs font-bold ${tagStyle}`}
                        >
                          {tag}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* نافذة تفاصيل طفل (Portal) */}
      {inspectedChildId &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setInspectedChildId(null)}
          >
            <div
              dir="rtl"
              className="bg-white rounded-[28px] max-w-md w-full p-6 sm:p-7 shadow-2xl border border-black/[0.06] space-y-5 relative my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <h3 className="text-lg font-extrabold text-black">
                  تفاصيل الطفل (#{inspectedChildId})
                </h3>
                <button
                  type="button"
                  onClick={() => setInspectedChildId(null)}
                  aria-label="إغلاق"
                  className="w-8 h-8 rounded-full bg-[#fff4e6] flex items-center justify-center text-neutral-500 hover:text-brand-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isLoadingDetails ? (
                <p className="text-sm text-neutral-500 py-6 text-center">
                  جاري جلب التفاصيل من /children/{inspectedChildId}...
                </p>
              ) : isDetailsError ? (
                <p className="text-sm text-red-600 py-4 text-center">
                  {detailsError?.message || 'تعذّر جلب تفاصيل الطفل'}
                </p>
              ) : (
                <div className="bg-[#fff9f2] rounded-2xl p-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">الاسم الكامل:</span>
                    <strong className="text-black">
                      {inspectedChild?.fullName || '—'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">تاريخ الميلاد:</span>
                    <strong className="text-black">
                      {inspectedChild?.birthDate || '—'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">الجنس:</span>
                    <strong className="text-black">
                      {inspectedChild?.gender === 'Male'
                        ? 'ذكر (Male)'
                        : inspectedChild?.gender === 'Female'
                        ? 'أنثى (Female)'
                        : inspectedChild?.gender || '—'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">المقاس:</span>
                    <strong className="text-black">
                      {inspectedChild?.size || '—'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">التفضيلات:</span>
                    <strong className="text-black">
                      {inspectedChild?.preferences || '—'}
                    </strong>
                  </div>
                </div>
              )}

              <Button
                variant="pink"
                fullWidth
                onClick={() => setInspectedChildId(null)}
              >
                <Button.Text>إغلاق</Button.Text>
              </Button>
            </div>
          </div>,
          document.body
        )}

      {/* نافذة إضافة / تعديل طفل (Portal) */}
      {isFormOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setIsFormOpen(false)}
          >
            <div
              dir="rtl"
              className="bg-white rounded-[28px] max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-black/[0.06] space-y-5 relative my-auto max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#ffe4e8] text-[#c84b63] flex items-center justify-center">
                    <Baby className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-black">
                      {editingChild ? 'تعديل بيانات الطفل' : 'إضافة طفل جديد'}
                    </h3>
                    <p className="text-xs text-neutral-500">
                      أدخلي بيانات الطفل بدقة لاختيار المقاس الأنسب
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  aria-label="إغلاق"
                  className="w-8 h-8 rounded-full bg-[#fff4e6] flex items-center justify-center text-neutral-500 hover:text-brand-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-right">
                <div>
                  <label className="block text-xs font-extrabold text-brand-ink mb-1.5">
                    اسم الطفل الكامل <span className="text-brand-pink">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.fullName}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        fullName: e.target.value,
                      }))
                    }
                    placeholder="مثال: ليان أو أحمد"
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-extrabold text-brand-ink mb-1.5">
                      تاريخ الميلاد
                    </label>
                    <input
                      type="date"
                      value={formState.birthDate}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          birthDate: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-brand-ink mb-1.5">
                      الجنس
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: 'Male', label: 'ذكر' },
                        { value: 'Female', label: 'أنثى' },
                      ].map((opt) => {
                        const active = formState.gender === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setFormState((prev) => ({
                                ...prev,
                                gender: opt.value,
                              }))
                            }
                            className={`py-2.5 rounded-xl text-xs font-extrabold border transition-colors ${
                              active
                                ? 'bg-[#c9f3e2] text-[#0f5132] border-[#8ce0bf]'
                                : 'bg-[#fff9f2] text-neutral-600 border-neutral-200 hover:border-brand-mint'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-brand-ink mb-1.5">
                    المقاس الحالي
                  </label>
                  <input
                    type="text"
                    value={formState.size}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, size: e.target.value }))
                    }
                    placeholder="مثال: 4Y أو اختاري من الأسفل"
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink transition-colors"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {QUICK_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({ ...prev, size: sz }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                          formState.size === sz
                            ? 'bg-brand-pink text-white border-brand-pink'
                            : 'bg-[#fff9f2] text-neutral-600 border-transparent hover:border-brand-pink/40'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-brand-ink mb-1.5">
                    التفضيلات / الذوق المفضل
                  </label>
                  <input
                    type="text"
                    value={formState.preferences}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        preferences: e.target.value,
                      }))
                    }
                    placeholder="مثال: قطن مريح 100%, ألوان باستيل..."
                    className="w-full rounded-xl bg-[#fff9f2] border border-neutral-200 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-brand-pink transition-colors"
                  />
                </div>

                <div className="pt-2 flex items-center gap-2.5">
                  <Button
                    type="submit"
                    variant="pink"
                    fullWidth
                    disabled={isSubmitting}
                  >
                    <Button.Text>
                      {isSubmitting
                        ? 'جاري الحفظ...'
                        : editingChild
                        ? 'حفظ التعديلات'
                        : 'إضافة الطفل'}
                    </Button.Text>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsFormOpen(false)}
                    className="bg-white border-neutral-200 text-neutral-600"
                  >
                    <Button.Text>إلغاء</Button.Text>
                  </Button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}