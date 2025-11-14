/**
 * 侧边栏组件
 */

import { Layout, Menu } from 'antd';
import {
  UserOutlined,
  TeamOutlined,
  SafetyOutlined,
  HomeOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

const { Sider } = Layout;

interface MenuItem {
  key: string;
  icon: React.ReactNode;
  label: string;
  path: string;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    key: '/dashboard',
    icon: <HomeOutlined />,
    label: '仪表盘',
    path: '/dashboard',
  },
  {
    key: '/users',
    icon: <UserOutlined />,
    label: '用户管理',
    path: '/users',
  },
  {
    key: '/roles',
    icon: <TeamOutlined />,
    label: '角色管理',
    path: '/roles',
  },
  {
    key: '/permissions',
    icon: <SafetyOutlined />,
    label: '权限管理',
    path: '/permissions',
  },
  {
    key: '/logs',
    icon: <FileTextOutlined />,
    label: '日志查看',
    path: '/logs',
  },
];

export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();

  // 根据用户权限过滤菜单项
  const filteredMenuItems = menuItems.filter((item) => {
    // 超级用户可以看到所有菜单
    if (user?.is_superuser) {
      return true;
    }
    // 普通用户只能看到仪表盘
    return item.key === '/dashboard';
  });

  const handleMenuClick = ({ key }: { key: string }) => {
    const item = menuItems.find((i) => i.key === key);
    if (item) {
      navigate(item.path);
    }
  };

  return (
    <Sider width={200} className="min-h-screen bg-white">
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={filteredMenuItems.map((item) => ({
          key: item.key,
          icon: item.icon,
          label: item.label,
        }))}
        onClick={handleMenuClick}
        className="h-full border-r-0"
      />
    </Sider>
  );
};

