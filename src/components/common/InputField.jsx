import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function InputField({
  type = 'text',
  name,
  placeholder,
  value,
  onChange,
  icon: Icon,
  required = true,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="relative w-full">
      {/* الأيقونة على اليمين (بما أن الموقع عربي RTL) */}
      {Icon && (
        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-neutral-500">
          <Icon className="w-5 h-5 stroke-[1.75]" />
        </div>
      )}

      <input
        type={inputType}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full bg-white text-brand-ink placeholder:text-neutral-400 text-sm md:text-base rounded-xl py-3.5 pr-12 pl-11 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-transparent focus:border-brand-pink/50 focus:outline-none focus:ring-2 focus:ring-brand-pink/20 transition-all"
      />

      {/* زر إظهار/إخفاء كلمة المرور */}
      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 left-3.5 flex items-center text-neutral-400 hover:text-brand-pink transition-colors"
          aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      )}
    </div>
  );
}