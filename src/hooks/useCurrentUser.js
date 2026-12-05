import { useQuery } from '@tanstack/react-query';
import { getCurrentUser } from '../services/userService';
import { useAuth } from '../context/AuthContext';

export const CURRENT_USER_QUERY_KEY = ['currentUser'];

export function useCurrentUser() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: getCurrentUser,
    enabled: Boolean(isAuthenticated),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}