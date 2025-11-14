/**
 * 角色相关类型定义
 * 对应后端 app/schemas/role.py
 */

import { PermissionResponse } from './permission';

export interface RoleBase {
  name: string;
  description?: string;
  is_super_admin: boolean;
}

export interface RoleCreate extends RoleBase {
  permission_ids?: number[];
}

export interface RoleUpdate {
  name?: string;
  description?: string;
  is_super_admin?: boolean;
}

export interface RoleResponse extends RoleBase {
  id: number;
  permissions: PermissionResponse[];
  created_at: string;
  updated_at: string;
}

export interface RoleListResponse {
  id: number;
  name: string;
  description?: string;
  is_super_admin: boolean;
  permission_count: number;
  created_at: string;
}

