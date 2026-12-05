import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // البيانات تبقى Fresh لمدة 5 دقائق
      gcTime: 1000 * 60 * 30,   // تبقى في الذاكرة المؤقتة (Cache) 30 دقيقة
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        // عدم إعادة المحاولة في أخطاء الصلاحيات أو البيانات غير الموجودة
        if (error?.status === 401 || error?.status === 403 || error?.status === 404) {
          return false;
        }
        // إعادة المحاولة مرتين فقط عند انقطاع الشبكة المؤقت
        return failureCount < 2;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    },
    mutations: {
      retry: 0,
    },
  },
});