/**
 * 页面头部组件
 */

import { Layout, Dropdown, Avatar, Space, Button } from 'antd';
import { UserOutlined, LogoutOutlined, SettingOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/store/authStore';
import { logout } from '@/services/auth';
import { logger } from '@/utils/logger';
import { useNavigate } from 'react-router-dom';
import type { MenuProps } from 'antd';

const { Header: AntHeader } = Layout;

export const Header = () => {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      logger.info('User logout initiated', { username: user?.username });
      await logout();
      setUser(null);
      logger.info('User logged out successfully');
      navigate('/login');
    } catch (error: any) {
      logger.error('Logout failed', {
        username: user?.username,
        error: error.response?.data || error.message,
      });
      // 即使API失败也清除本地状态
      setUser(null);
      navigate('/login');
    }
  };

  const menuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
      onClick: () => navigate('/profile'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
      onClick: () => navigate('/settings'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '登出',
      onClick: handleLogout,
    },
  ];

  return (
    <AntHeader className="bg-white px-6 flex items-center justify-between shadow-sm">
      <div className="text-xl font-bold text-gray-800">FastAPI 管理系统</div>
      <div className="flex items-center gap-4">
        {user ? (
          <Dropdown menu={{ items: menuItems }} placement="bottomRight">
            <Space className="cursor-pointer">
              <Avatar icon={<UserOutlined />} />
              <span className="text-gray-700">{user.username}</span>
            </Space>
          </Dropdown>
        ) : (
          <Button type="primary" onClick={() => navigate('/login')}>
            登录
          </Button>
        )}
      </div>
    </AntHeader>
  );
};

