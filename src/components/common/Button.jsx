import React, { createContext, useContext } from 'react';
import { Loader2 } from 'lucide-react';

const ButtonContext = createContext({
  isLoading: false,
  disabled: false,
});

const VARIANT_CLASSES = {
  pink: 'bg-brand-pink hover:bg-brand-pink-dark text-white shadow-sm',
  mint: 'bg-brand-mint hover:bg-brand-mint-dark text-white shadow-sm',
  outline:
    'border-2 border-brand-pink text-brand-pink hover:bg-brand-pink/10 bg-transparent',
  ghost: 'text-brand-ink hover:bg-black/5 bg-transparent',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-sm rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-base rounded-2xl gap-2',
  lg: 'px-6 py-3.5 text-lg rounded-2xl gap-2.5',
};

function ButtonRoot({
  children,
  variant = 'pink',
  size = 'md',
  type = 'button',
  isLoading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  onClick,
  ...rest
}) {
  const isInactive = disabled || isLoading;

  return (
    <ButtonContext.Provider value={{ isLoading, disabled: isInactive }}>
      <button
        type={type}
        disabled={isInactive}
        onClick={onClick}
        className={`inline-flex items-center justify-center font-arabic font-semibold transition-all duration-200 select-none active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed disabled:active:scale-100 ${
          VARIANT_CLASSES[variant] || VARIANT_CLASSES.pink
        } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
        {...rest}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
        {children}
      </button>
    </ButtonContext.Provider>
  );
}

function ButtonText({ children, className = '' }) {
  return <span className={`leading-none ${className}`}>{children}</span>;
}

function ButtonIcon({ children, position = 'start', className = '' }) {
  const { isLoading } = useContext(ButtonContext);

  // إذا كان الزر بحالة تحميل، نكتفي بـ Loader2 بالبداية حتى لا تتزاحم الأيقونات
  if (isLoading && position === 'start') return null;

  return (
    <span className={`inline-flex items-center shrink-0 ${className}`}>
      {children}
    </span>
  );
}

export const Button = Object.assign(ButtonRoot, {
  Text: ButtonText,
  Icon: ButtonIcon,
});

export default Button;