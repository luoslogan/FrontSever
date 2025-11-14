/**
 * 路由配置
 */

import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Dashboard } from '@/pages/Dashboard';
import { UserList } from '@/pages/users/UserList';
import { UserDetail } from '@/pages/users/UserDetail';
import { RoleList } from '@/pages/roles/RoleList';
import { RoleDetail } from '@/pages/roles/RoleDetail';
import { PermissionList } from '@/pages/permissions/PermissionList';
import { LogViewer } from '@/components/common/LogViewer';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'users',
        element: <UserList />,
      },
      {
        path: 'users/:id',
        element: <UserDetail />,
      },
      {
        path: 'roles',
        element: <RoleList />,
      },
      {
        path: 'roles/:id',
        element: <RoleDetail />,
      },
      {
        path: 'permissions',
        element: <PermissionList />,
      },
      {
        path: 'logs',
        element: <LogViewer />,
      },
    ],
  },
]);

