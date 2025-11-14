/**
 * 角色管理API服务
 * 对应后端 app/routers/roles.py
 */

import api from '@/utils/request';
import { logger } from '@/utils/logger';
import type {
  RoleCreate,
  RoleUpdate,
  RoleResponse,
  RoleListResponse,
} from '@/types/role';
import type { PaginationParams } from '@/types/api';

/**
 * 创建角色(需要超级用户权限)
 */
export const createRole = async (data: RoleCreate): Promise<RoleResponse> => {
  try {
    logger.info('Create role attempt', { name: data.name });
    const response = await api.post('/roles/', data);
    logger.info('Role created successfully', { roleId: response.data.id, name: data.name });
    return response.data;
  } catch (error: any) {
    logger.error('Create role failed', {
      name: data.name,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 获取角色列表
 */
export const getRoles = async (params?: PaginationParams): Promise<RoleListResponse[]> => {
  const response = await api.get('/roles/', { params });
  return response.data;
};

/**
 * 获取角色详情
 */
export const getRole = async (roleId: number): Promise<RoleResponse> => {
  const response = await api.get(`/roles/${roleId}`);
  return response.data;
};

/**
 * 更新角色(需要超级用户权限)
 */
export const updateRole = async (
  roleId: number,
  data: RoleUpdate
): Promise<RoleResponse> => {
  try {
    logger.info('Update role attempt', { roleId, data });
    const response = await api.put(`/roles/${roleId}`, data);
    logger.info('Role updated successfully', { roleId });
    return response.data;
  } catch (error: any) {
    logger.error('Update role failed', {
      roleId,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 删除角色(需要超级用户权限)
 */
export const deleteRole = async (roleId: number): Promise<void> => {
  try {
    logger.info('Delete role attempt', { roleId });
    await api.delete(`/roles/${roleId}`);
    logger.info('Role deleted successfully', { roleId });
  } catch (error: any) {
    logger.error('Delete role failed', {
      roleId,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 给角色分配权限(需要超级用户权限)
 */
export const assignPermissionToRole = async (
  roleId: number,
  permissionId: number
): Promise<RoleResponse> => {
  try {
    logger.info('Assign permission to role attempt', { roleId, permissionId });
    const response = await api.post(`/roles/${roleId}/permissions/${permissionId}`);
    logger.info('Permission assigned successfully', { roleId, permissionId });
    return response.data;
  } catch (error: any) {
    logger.error('Assign permission failed', {
      roleId,
      permissionId,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 移除角色的权限(需要超级用户权限)
 */
export const removePermissionFromRole = async (
  roleId: number,
  permissionId: number
): Promise<RoleResponse> => {
  try {
    logger.info('Remove permission from role attempt', { roleId, permissionId });
    const response = await api.delete(`/roles/${roleId}/permissions/${permissionId}`);
    logger.info('Permission removed successfully', { roleId, permissionId });
    return response.data;
  } catch (error: any) {
    logger.error('Remove permission failed', {
      roleId,
      permissionId,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

