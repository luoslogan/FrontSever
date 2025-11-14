/**
 * 认证状态管理
 * 使用Zustand管理用户认证状态
 */

import { create } from 'zustand';
import type { UserResponse } from '@/types/user';
import { getCurrentUser } from '@/services/user';
import { logger } from '@/utils/logger';

interface AuthState {
  user: UserResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  setUser: (user: UserResponse | null) => void;
  fetchUser: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  setUser: (user) => {
    logger.debug('User state updated', { userId: user?.id, username: user?.username });
    set({
      user,
      isAuthenticated: !!user,
    });
  },

  fetchUser: async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      logger.debug('No token found, user not authenticated');
      set({ user: null, isAuthenticated: false, isLoading: false });
      return;
    }

    set({ isLoading: true });
    try {
      logger.debug('Fetching current user');
      const user = await getCurrentUser();
      logger.info('User fetched successfully', { userId: user.id, username: user.username });
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      // Token无效, 清除状态
      logger.warn('Token invalid, clearing auth state', {
        error: error.response?.data || error.message,
      });
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  logout: () => {
    logger.info('Clearing auth state');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    set({
      user: null,
      isAuthenticated: false,
    });
  },
}));

