/**
 * 路由守卫组件
 * 保护需要认证的路由
 */

import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useEffect, useRef } from 'react';
import { Loading } from '@/components/common/Loading';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading, fetchUser } = useAuthStore();
  const hasCheckedAuthRef = useRef(false);

  useEffect(() => {
    // 如果已经认证, 标记为已检查
    if (isAuthenticated) {
      hasCheckedAuthRef.current = true;
      return;
    }

    // 只在首次挂载时检查一次
    if (hasCheckedAuthRef.current) return;
    
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        // 如果有token, 尝试获取用户信息来恢复认证状态
        try {
          await fetchUser();
        } catch (error) {
          // fetchUser 失败时已经清理了状态, 这里只需要标记为已检查
          console.error('Failed to fetch user:', error);
        }
      }
      // 无论成功或失败, 都标记为已检查
      hasCheckedAuthRef.current = true;
    };

    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]); // 当认证状态变化时重新检查

  // 如果已经认证且不在加载中, 直接渲染子组件
  if (isAuthenticated && !isLoading) {
    return <>{children}</>;
  }

  // 如果正在加载, 显示加载中
  if (isLoading) {
    return <Loading fullScreen />;
  }

  // 如果正在检查认证状态(首次挂载且未认证), 显示加载中
  if (!hasCheckedAuthRef.current) {
    return <Loading fullScreen />;
  }

  // 检查完成后, 如果未认证则跳转到登录页
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

