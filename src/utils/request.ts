/**
 * HTTP请求工具
 * 封装Axios, 提供统一的请求接口
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { message } from 'antd';
import { logger } from './logger';

// API基础URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_PREFIX = import.meta.env.VITE_API_PREFIX || '/api/v1';

/**
 * 创建Axios实例
 */
const api: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}${API_PREFIX}`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // 后端设置了Cookie，需要启用此选项
});

/**
 * 请求拦截器 - 添加Token和日志
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 记录请求日志
    const requestInfo = {
      method: config.method?.toUpperCase(),
      url: `${config.baseURL}${config.url}`,
      data: config.data instanceof FormData ? 'FormData' : config.data,
    };
    logger.debug('API Request', requestInfo);
    
    // 从localStorage获取token
    const token = localStorage.getItem('access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // 如果是FormData，删除Content-Type让浏览器自动设置
    if (config.data instanceof FormData && config.headers) {
      delete config.headers['Content-Type'];
    }
    
    return config;
  },
  (error: AxiosError) => {
    logger.error('Request Error', error);
    return Promise.reject(error);
  }
);

/**
 * 响应拦截器 - 处理错误和Token刷新
 */
api.interceptors.response.use(
  (response: AxiosResponse) => {
    // 成功响应直接返回
    logger.info('API Response', {
      status: response.status,
      url: response.config.url,
      data: response.data,
    });
    return response;
  },
  async (error: AxiosError) => {
    // 网络错误或请求被取消
    if (!error.response) {
      const errorMessage = error.message || '网络错误，请检查网络连接';
      logger.error('Network Error', {
        message: errorMessage,
        error: error.message,
        config: error.config,
      });
      message.error(errorMessage);
      return Promise.reject(error);
    }

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // 401错误 - Token过期或无效
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // 尝试刷新Token
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(
            `${API_BASE_URL}${API_PREFIX}/auth/refresh`,
            { refresh_token: refreshToken },
            { withCredentials: true }
          );

          const { access_token } = response.data;
          localStorage.setItem('access_token', access_token);

          // 重试原始请求
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${access_token}`;
          }
          return api(originalRequest);
        }
      } catch (refreshError) {
        // 刷新Token失败, 清除本地存储并跳转到登录页
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // 处理其他错误
    const errorMessage = 
      (error.response?.data as any)?.detail || 
      (error.response?.data as any)?.message || 
      error.message || 
      '请求失败';

    // 记录错误日志
    logger.error('API Error', {
      status: error.response.status,
      url: error.config?.url,
      message: errorMessage,
      response: error.response.data,
    });

    // 显示错误消息
    if (error.response?.status !== 401) {
      message.error(errorMessage);
    }

    return Promise.reject(error);
  }
);

export default api;

