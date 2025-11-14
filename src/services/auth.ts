/**
 * 认证相关API服务
 * 对应后端 app/routers/auth.py
 */

import api from '@/utils/request';
import { logger } from '@/utils/logger';
import type {
  Token,
  UserRegister,
  UserLogin,
  TokenRefreshResponse,
  DeviceListResponse,
  LogoutResponse,
  RevokeDeviceResponse,
} from '@/types/auth';

/**
 * 用户注册
 */
export const register = async (data: UserRegister) => {
  try {
    logger.info('User registration attempt', { username: data.username, email: data.email });
    const response = await api.post('/auth/register', data);
    logger.info('User registration success', { username: data.username });
    return response.data;
  } catch (error: any) {
    logger.error('User registration failed', {
      username: data.username,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 用户登录
 * 使用FormData格式(对应OAuth2PasswordRequestForm)
 */
export const login = async (data: UserLogin): Promise<Token> => {
  const formData = new FormData();
  formData.append('username', data.username);
  formData.append('password', data.password);

  try {
    // FormData不需要手动设置Content-Type，浏览器会自动设置
    const response = await api.post('/auth/login', formData);
    
    logger.debug('Login API response', { status: response.status, data: response.data });
    const tokenData = response.data;
    
    // 保存Token到localStorage
    if (tokenData.access_token) {
      localStorage.setItem('access_token', tokenData.access_token);
      logger.info('Access token saved');
    }
    if (tokenData.refresh_token) {
      localStorage.setItem('refresh_token', tokenData.refresh_token);
      logger.info('Refresh token saved');
    }
    
    return tokenData;
  } catch (error: any) {
    logger.error('Login API error', {
      error: error.response?.data || error.message,
      status: error.response?.status,
    });
    throw error;
  }
};

/**
 * 刷新Access Token
 */
export const refreshToken = async (refreshToken?: string): Promise<TokenRefreshResponse> => {
  try {
    logger.debug('Token refresh attempt');
    const response = await api.post('/auth/refresh', {
      refresh_token: refreshToken || localStorage.getItem('refresh_token'),
    });
    
    const tokenData = response.data;
    
    // 更新Access Token
    if (tokenData.access_token) {
      localStorage.setItem('access_token', tokenData.access_token);
      logger.info('Token refreshed successfully');
    }
    
    return tokenData;
  } catch (error: any) {
    logger.error('Token refresh failed', {
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 用户登出
 */
export const logout = async (): Promise<LogoutResponse> => {
  try {
    logger.info('User logout attempt');
    const response = await api.post('/auth/logout');
    
    // 清除本地Token
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    logger.info('User logged out successfully');
    
    return response.data;
  } catch (error: any) {
    logger.error('Logout failed', {
      error: error.response?.data || error.message,
    });
    // 即使API失败也清除本地Token
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    throw error;
  }
};

/**
 * 获取当前用户的所有登录设备
 */
export const getDevices = async (): Promise<DeviceListResponse> => {
  const response = await api.get('/auth/devices');
  return response.data;
};

/**
 * 撤销指定设备的登录
 */
export const revokeDevice = async (deviceId: number): Promise<RevokeDeviceResponse> => {
  try {
    logger.info('Revoke device attempt', { deviceId });
    const response = await api.delete(`/auth/devices/${deviceId}`);
    logger.info('Device revoked successfully', { deviceId });
    return response.data;
  } catch (error: any) {
    logger.error('Revoke device failed', {
      deviceId,
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

/**
 * 撤销所有设备的登录(除了当前设备)
 */
export const revokeAllDevices = async (): Promise<LogoutResponse> => {
  try {
    logger.info('Revoke all devices attempt');
    const response = await api.post('/auth/devices/revoke-all');
    logger.info('All devices revoked successfully');
    return response.data;
  } catch (error: any) {
    logger.error('Revoke all devices failed', {
      error: error.response?.data || error.message,
    });
    throw error;
  }
};

