/**
 * 用户管理API服务
 * 对应后端 app/routers/users.py
 */

import api from '@/utils/request';
import { logger } from '@/utils/logger';
import type {
  UserResponse,
  UserUpdate,
  UserRoleAssign,
  PasswordChange,
  PasswordChangeResponse,
} from '@/types/user';
import type { PaginationParams } from '@/types/api';

/**
 * 获取当前登录用户信息
 */
export const getCurrentUser = async (): Promise<UserResponse> => {
  const response = await api.get('/users/me');
  return response.data;
};

/**
 * 获取用户列表(需要超级用户权限)
 */
export const getUsers = async (params?: PaginationParams): Promise<UserResponse[]> => {
  const response = await api.get('/users/', { params });
  return response.data;
};

/**
 * 获取用户详情(需要超级用户权限)
 */
export const getUser = async (userId: number): Promise<UserResponse> => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};

/**
 * 更新用户信息(需要超级用户权限)
 */
export const updateUser = async (
  userId: number,
  data: UserUpdate
): Promise<UserResponse> => {
  try {
    logger.info('Update user attempt', { userId, data });
    const response = await api.put(`/users/${userId}`, data);
    logger.info('User updated successfully', { userId });
    return response.data;
  } catch (error: any) {
    logger.error('Update user failed', {
      userId,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 修改当前用户密码
 */
export const changePassword = async (
  data: PasswordChange
): Promise<PasswordChangeResponse> => {
  try {
    logger.info('Change password attempt');
    const response = await api.post('/users/me/change-password', data);
    logger.info('Password changed successfully');
    return response.data;
  } catch (error: any) {
    logger.error('Change password failed', {
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 给用户分配角色(需要超级用户权限)
 */
export const assignRolesToUser = async (
  userId: number,
  data: UserRoleAssign
): Promise<UserResponse> => {
  try {
    logger.info('Assign roles to user attempt', { userId, roleIds: data.role_ids });
    const response = await api.post(`/users/${userId}/roles`, data);
    logger.info('Roles assigned successfully', { userId, roleIds: data.role_ids });
    return response.data;
  } catch (error: any) {
    logger.error('Assign roles failed', {
      userId,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 移除用户的角色(需要超级用户权限)
 */
export const removeRoleFromUser = async (
  userId: number,
  roleId: number
): Promise<UserResponse> => {
  try {
    logger.info('Remove role from user attempt', { userId, roleId });
    const response = await api.delete(`/users/${userId}/roles/${roleId}`);
    logger.info('Role removed successfully', { userId, roleId });
    return response.data;
  } catch (error: any) {
    logger.error('Remove role failed', {
      userId,
      roleId,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

