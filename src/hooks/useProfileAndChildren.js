import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getCurrentUser,
  updateUserProfile,
  changeUserPassword,
  getAllChildren,
  getChildById,
  addChild,
  updateChild,
  deleteChild,
} from '../services/userService';
import { useAuth } from '../context/AuthContext';
import {
  bindUserPointsContext,
  getUserPoints,
  subscribeToPointsChange,
} from '../utils/pointsManager';

export const CURRENT_USER_QUERY_KEY = ['currentUser'];
export const CHILDREN_QUERY_KEY = ['children'];

export function useCurrentUser() {
  const { isAuthenticated } = useAuth();

  const query = useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: getCurrentUser,
    enabled: Boolean(isAuthenticated),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  useEffect(() => {
    if (query.data) {
      bindUserPointsContext(query.data);
    }
  }, [query.data]);

  return query;
}

export function useUserPoints() {
  const [points, setPoints] = useState(() => getUserPoints());

  useEffect(() => {
    setPoints(getUserPoints());
    return subscribeToPointsChange((updatedPoints) => {
      setPoints(updatedPoints);
    });
  }, []);

  return points;
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: changeUserPassword,
  });
}

export function useChildrenList() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: CHILDREN_QUERY_KEY,
    queryFn: getAllChildren,
    enabled: Boolean(isAuthenticated),
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });
}

export function useChildDetails(childId) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['child', childId],
    queryFn: () => getChildById(childId),
    enabled: Boolean(isAuthenticated && childId),
    retry: 1,
  });
}

export function useAddChild() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addChild,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHILDREN_QUERY_KEY });
    },
  });
}

export function useUpdateChild() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateChild,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: CHILDREN_QUERY_KEY });
      if (variables?.childId) {
        queryClient.invalidateQueries({ queryKey: ['child', variables.childId] });
      }
    },
  });
}

export function useDeleteChild() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteChild,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHILDREN_QUERY_KEY });
    },
  });
}