/**
 * 用户相关类型定义
 * 对应后端 app/schemas/user.py
 */

import { RoleListResponse } from './role';

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  full_name?: string;
  is_active: boolean;
  is_superuser: boolean;
  roles: RoleListResponse[];
  created_at: string;
  updated_at: string;
}

export interface UserUpdate {
  email?: string;
  full_name?: string;
  is_active?: boolean;
}

export interface UserRoleAssign {
  role_ids: number[];
}

export interface PasswordChange {
  old_password: string;
  new_password: string;
}

export interface PasswordChangeResponse {
  message: string;
}

