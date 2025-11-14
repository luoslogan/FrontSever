/**
 * 认证相关类型定义
 * 对应后端 app/schemas/auth.py
 */

export interface Token {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in?: number;
}

export interface TokenRefresh {
  refresh_token?: string;
}

export interface TokenRefreshResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface UserRegister {
  username: string;
  email: string;
  password: string;
  full_name?: string;
}

export interface UserLogin {
  username: string;
  password: string;
}

export interface RefreshTokenInfo {
  id: number;
  device_name?: string;
  device_type?: string;
  ip_address?: string;
  created_at: string;
  expires_at: string;
  revoked: boolean;
}

export interface DeviceListResponse {
  devices: RefreshTokenInfo[];
  total: number;
}

export interface LogoutResponse {
  message: string;
}

export interface RevokeDeviceResponse {
  message: string;
}

