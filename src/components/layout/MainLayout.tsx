/**
 * 主布局组件
 */

import { Layout } from 'antd';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Outlet } from 'react-router-dom';

const { Content } = Layout;

export const MainLayout = () => {
  return (
    <Layout className="min-h-screen">
      <Header />
      <Layout>
        <Sidebar />
        <Layout className="bg-gray-50">
          <Content className="m-4 p-6 bg-white rounded-lg shadow-sm">
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

