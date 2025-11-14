/**
 * 登录页面
 */

import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '@/services/auth';
import { useAuthStore } from '@/store/authStore';
import { logger } from '@/utils/logger';
import { useState } from 'react';

export const Login = () => {
  const navigate = useNavigate();
  const { fetchUser } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true);
    logger.info('Login attempt', { username: values.username });
    
    try {
      await login(values);
      logger.info('Login success', { username: values.username });
      
      // 获取用户信息
      await fetchUser();
      message.success('登录成功');
      navigate('/dashboard');
    } catch (error: any) {
      logger.error('Login failed', {
        username: values.username,
        error: error.response?.data || error.message,
      });
      
      const errorMessage = 
        error.response?.data?.detail || 
        error.message || 
        '登录失败，请检查用户名和密码';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Card className="w-full max-w-md shadow-lg">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">欢迎登录</h1>
          <p className="text-gray-500 mt-2">FastAPI 管理系统</p>
        </div>

        <Form
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          size="large"
          layout="vertical"
        >
          <Form.Item
            name="username"
            rules={[
              { required: true, message: '请输入用户名或邮箱' },
              { min: 3, message: '用户名至少3个字符' },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="用户名或邮箱"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, message: '密码至少6个字符' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              className="w-full"
              loading={loading}
            >
              登录
            </Button>
          </Form.Item>

          <div className="text-center">
            <Link to="/register" className="text-blue-500 hover:text-blue-600">
              还没有账号？立即注册
            </Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

