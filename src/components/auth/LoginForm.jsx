import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Mail, Lock } from 'lucide-react';
import InputField from '../common/InputField';
import Button from '../common/Button';
import { loginRequest } from '../../services/authService';
import { AUTH_USER_QUERY_KEY, useAuth } from '../../context/AuthContext';

export default function LoginForm({ onSwitchToRegister, onSuccess }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const queryClient = useQueryClient();
  const { setSession } = useAuth();

  const loginMutation = useMutation({
    mutationFn: loginRequest,
    // 1. التحديث التفاؤلي (Optimistic Update) وحفظ نسخة احتياطية للكاش
    onMutate: async (newCredentials) => {
      await queryClient.cancelQueries({ queryKey: AUTH_USER_QUERY_KEY });
      const previousUser = queryClient.getQueryData(AUTH_USER_QUERY_KEY);

      queryClient.setQueryData(AUTH_USER_QUERY_KEY, (old) => ({
        ...old,
        email: newCredentials.email,
      }));

      return { previousUser };
    },
    // 2. التراجع التلقائي (Rollback) عند فشل الطلب
    onError: (_err, _newCredentials, context) => {
      if (context?.previousUser !== undefined) {
        queryClient.setQueryData(AUTH_USER_QUERY_KEY, context.previousUser);
      }
    },
    // 3. عند النجاح: حفظ الجلسة وإلغاء صلاحية الكاش لجلب أحدث بيانات المستخدم
    onSuccess: (data) => {
      setSession(data);
      queryClient.invalidateQueries({ queryKey: AUTH_USER_QUERY_KEY });
      if (onSuccess) onSuccess(data);
    },
  });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (loginMutation.isError) loginMutation.reset();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    loginMutation.mutate({
      email: formData.email,
      password: formData.password,
    });
  };

  return (
    <div className="w-full max-w-md mx-auto text-center">
      <h1 className="text-3xl md:text-4xl font-bold text-black mb-2">
        تسجيل الدخول
      </h1>
      <p className="text-base md:text-lg text-neutral-700 mb-8">
        مرحباً بعودتك مجدداً!
      </p>

      {loginMutation.isError && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm">
          {loginMutation.error?.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة'}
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
            isLoading={loginMutation.isPending}
            className="rounded-xl py-3 shadow-sm"
          >
            <Button.Text>تسجيل الدخول</Button.Text>
          </Button>
        </div>
      </form>

      <p className="mt-6 text-sm md:text-base text-black font-medium">
        ليس لديك حساب؟{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="text-brand-pink hover:text-brand-pink-dark font-bold transition-colors hover:underline"
        >
          إنشاء حساب جديد
        </button>
      </p>
    </div>
  );
}