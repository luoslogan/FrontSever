/**
 * 权限相关类型定义
 * 对应后端 app/schemas/permission.py
 */

export interface PermissionBase {
  name: string;
  resource: string;
  action: string;
  description?: string;
}

export interface PermissionCreate extends PermissionBase {}

export interface PermissionUpdate {
  resource?: string;
  action?: string;
  description?: string;
}

export interface PermissionResponse extends PermissionBase {
  id: number;
  created_at: string;
}

