import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Mail, User, Lock } from 'lucide-react';
import InputField from '../common/InputField';
import Button from '../common/Button';
import { registerRequest } from '../../services/authService';
import { AUTH_USER_QUERY_KEY, useAuth } from '../../context/AuthContext';

export default function RegisterForm({ onSwitchToLogin, onSuccess }) {
  const [formData, setFormData] = useState({
    email: '',
    fullName: '',
    password: '',
  });
  const queryClient = useQueryClient();
  const { setSession } = useAuth();

  const registerMutation = useMutation({
    mutationFn: registerRequest,
    onMutate: async (newUser) => {
      await queryClient.cancelQueries({ queryKey: AUTH_USER_QUERY_KEY });
      const previousUser = queryClient.getQueryData(AUTH_USER_QUERY_KEY);

      queryClient.setQueryData(AUTH_USER_QUERY_KEY, {
        email: newUser.email,
        fullName: newUser.fullName,
      });

      return { previousUser };
    },
    onError: (_err, _newUser, context) => {
      if (context?.previousUser !== undefined) {
        queryClient.setQueryData(AUTH_USER_QUERY_KEY, context.previousUser);
      }
    },
    onSuccess: (data) => {
      setSession(data);
      queryClient.invalidateQueries({ queryKey: AUTH_USER_QUERY_KEY });
      if (onSuccess) onSuccess(data);
    },
  });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (registerMutation.isError) registerMutation.reset();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    registerMutation.mutate({
      email: formData.email,
      fullName: formData.fullName,
      password: formData.password,
    });
  };

  return (
    <div className="w-full max-w-md mx-auto text-center">
      <h1 className="text-3xl md:text-4xl font-bold text-black mb-2">
        إنشاء حساب جديد
      </h1>
      <p className="text-base md:text-lg text-neutral-700 mb-8">
        لنبدأ رحلتنا معاً
      </p>

      {registerMutation.isError && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm">
          {registerMutation.error?.message || 'حدث خطأ أثناء إنشاء الحساب، يرجى المحاولة مجدداً'}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          type="email"
          name="email"
          placeholder="البريد الإلكتروني"
          value={formData.email}
          onChange={handleChange}
          icon={Mail}
        />

        <InputField
          type="text"
          name="fullName"
          placeholder="الاسم الكامل"
          value={formData.fullName}
          onChange={handleChange}
          icon={User}
        />

        <InputField
          type="password"
          name="password"
          placeholder="كلمة المرور"
          value={formData.password}
          onChange={handleChange}
          icon={Lock}
        />

        <div className="pt-2">
          <Button
            type="submit"
            variant="pink"
            size="lg"
            fullWidth
            isLoading={registerMutation.isPending}
            className="rounded-xl py-3 shadow-sm"
          >
            <Button.Text>إنشاء حساب</Button.Text>
          </Button>
        </div>
      </form>

      <p className="mt-6 text-sm md:text-base text-black font-medium">
        لديك حساب بالفعل؟{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-brand-pink hover:text-brand-pink-dark font-bold transition-colors hover:underline"
        >
          تسجيل الدخول
        </button>
      </p>
    </div>
  );
}