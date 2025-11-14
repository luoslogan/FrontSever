/**
 * 权限管理API服务
 * 对应后端 app/routers/permissions.py
 */

import api from '@/utils/request';
import { logger } from '@/utils/logger';
import type {
  PermissionCreate,
  PermissionUpdate,
  PermissionResponse,
} from '@/types/permission';
import type { PaginationParams } from '@/types/api';

/**
 * 创建权限(需要超级用户权限)
 */
export const createPermission = async (
  data: PermissionCreate
): Promise<PermissionResponse> => {
  try {
    logger.info('Create permission attempt', { name: data.name, resource: data.resource });
    const response = await api.post('/permissions/', data);
    logger.info('Permission created successfully', { permissionId: response.data.id });
    return response.data;
  } catch (error: any) {
    logger.error('Create permission failed', {
      name: data.name,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 获取权限列表
 */
export const getPermissions = async (
  params?: PaginationParams & { resource?: string }
): Promise<PermissionResponse[]> => {
  const response = await api.get('/permissions/', { params });
  return response.data;
};

/**
 * 获取权限详情
 */
export const getPermission = async (
  permissionId: number
): Promise<PermissionResponse> => {
  const response = await api.get(`/permissions/${permissionId}`);
  return response.data;
};

/**
 * 更新权限(需要超级用户权限)
 */
export const updatePermission = async (
  permissionId: number,
  data: PermissionUpdate
): Promise<PermissionResponse> => {
  try {
    logger.info('Update permission attempt', { permissionId, data });
    const response = await api.put(`/permissions/${permissionId}`, data);
    logger.info('Permission updated successfully', { permissionId });
    return response.data;
  } catch (error: any) {
    logger.error('Update permission failed', {
      permissionId,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 删除权限(需要超级用户权限)
 */
export const deletePermission = async (permissionId: number): Promise<void> => {
  try {
    logger.info('Delete permission attempt', { permissionId });
    await api.delete(`/permissions/${permissionId}`);
    logger.info('Permission deleted successfully', { permissionId });
  } catch (error: any) {
    logger.error('Delete permission failed', {
      permissionId,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

