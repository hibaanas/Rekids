import React, { createContext, useContext } from 'react';
import {
  RefreshCw,
  Tag,
  CalendarCheck,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import Button from '../common/Button';

const ProductCardContext = createContext(null);

function useProductCard() {
  const ctx = useContext(ProductCardContext);
  if (!ctx) {
    throw new Error('ProductCard subcomponents must be used within ProductCard');
  }
  return ctx;
}

export function ProductCard({ product, children, className = '' }) {
  return (
    <ProductCardContext.Provider value={{ product }}>
      <article
        className={`bg-white rounded-[24px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.04)] border border-black/[0.04] flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,0,0,0.07)] ${className}`}
      >
        {children}
      </article>
    </ProductCardContext.Provider>
  );
}

function Media() {
  const { product } = useProductCard();

  const badgeStyleMap = {
    mint: 'bg-[#aef0d9] text-[#0f5132]',
    pink: 'bg-brand-pink/15 text-[#9f2b40]',
    cream: 'bg-[#fff4e6] text-brand-ink border border-black/[0.06]',
  };

  const renderBadgeIcon = () => {
    if (product.type === 'swap') return <RefreshCw className="w-3.5 h-3.5" />;
    if (product.type === 'buy') return <Tag className="w-3.5 h-3.5" />;
    return <CalendarCheck className="w-3.5 h-3.5 text-brand-pink" />;
  };

  const resolvedBadgeText =
    product.badgeText ||
    product.badge ||
    (product.type === 'buy'
      ? 'للبيع'
      : product.type === 'rent'
      ? 'للإيجار - مناسبات'
      : 'صندوق تبديل - ضمن الباقة');

  const resolvedBadgeTone =
    product.badgeTone || (product.type === 'buy' ? 'pink' : 'mint');

  return (
    <div className="relative rounded-[18px] overflow-hidden bg-brand-cream/60 aspect-[4/3] mb-4">
      <img
        src={product.image}
        alt={product.title}
        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
      />

      {/* شارة النوع فوق الصورة */}
      <span
        className={`absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold shadow-2xs ${
          badgeStyleMap[resolvedBadgeTone] || badgeStyleMap.mint
        }`}
      >
        {renderBadgeIcon()}
        <span>{resolvedBadgeText}</span>
      </span>
    </div>
  );
}

function Body() {
  const { product } = useProductCard();

  return (
    <div className="space-y-2.5 flex-1">
      {/* المقاس / العمر + شارة التعقيم */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-neutral-500">
          {product.type === 'swap'
            ? `العمر: ${product.ageGroup}`
            : `المقاس: ${product.size}`}
        </span>

        <span className="inline-flex items-center gap-1 font-bold text-brand-mint-dark">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{product.sterilization || 'تعقيم طبي موثق بالبخار'}</span>
        </span>
      </div>

      {/* اسم المنتج */}
      <h3 className="text-base sm:text-lg font-extrabold text-black leading-[1.4]">
        {product.title}
      </h3>

      {/* الوصف أو الحالة */}
      {product.type === 'rent' ? (
        <div className="inline-block bg-brand-cream px-2.5 py-0.5 rounded-lg text-xs font-bold text-brand-ink">
          {product.condition}
        </div>
      ) : (
        <p className="text-xs sm:text-sm text-neutral-500 leading-[1.75] line-clamp-2">
          {product.description}
        </p>
      )}
    </div>
  );
}

function Footer({ onAction }) {
  const { product } = useProductCard();

  const isBuy = product.type === 'buy';
  const isRent = product.type === 'rent';

  const resolvedCtaLabel =
    product.ctaLabel ||
    (isBuy
      ? 'أضف للسلة'
      : isRent
      ? 'احجز موعد الإيجار'
      : 'اطلب التبديل');

  return (
    <div className="pt-4 mt-4 border-t border-neutral-100 space-y-3">
      {/* عرض السعر في حال البيع أو الإيجار */}
      {isBuy && (
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-black">
            {product.price} {product.currency || 'ل.س'}
          </span>
          {product.oldPrice && (
            <span className="text-xs text-neutral-400 line-through">
              {product.oldPrice} {product.currency || 'ل.س'}
            </span>
          )}
        </div>
      )}

      {isRent && (
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-extrabold text-black">
            {product.price} {product.currency || 'ل.س'}
          </span>
          <span className="text-xs text-neutral-500 font-semibold">
            / {product.unit || 'يوم'}
          </span>
        </div>
      )}

      {/* زر الإجراء حسب نوع المنتج */}
      {isBuy ? (
        <Button
          variant="pink"
          size="sm"
          fullWidth
          onClick={() => onAction?.(product)}
        >
          <Button.Icon>
            <ShoppingBag className="w-4 h-4" />
          </Button.Icon>
          <Button.Text>{resolvedCtaLabel}</Button.Text>
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          fullWidth
          onClick={() => onAction?.(product)}
          className="bg-white border-neutral-200 text-brand-ink hover:border-brand-pink hover:text-brand-pink"
        >
          <Button.Icon>
            {isRent ? (
              <CalendarCheck className="w-4 h-4 text-brand-pink" />
            ) : (
              <RefreshCw className="w-4 h-4 text-brand-mint-dark" />
            )}
          </Button.Icon>
          <Button.Text>{resolvedCtaLabel}</Button.Text>
        </Button>
      )}
    </div>
  );
}

ProductCard.Media = Media;
ProductCard.Body = Body;
ProductCard.Footer = Footer;

export default ProductCard;