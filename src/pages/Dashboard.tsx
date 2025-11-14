/**
 * 仪表盘页面
 */

import { Card, Row, Col, Statistic } from 'antd';
import { UserOutlined, TeamOutlined, SafetyOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { getUsers } from '@/services/user';
import { getRoles } from '@/services/role';
import { getPermissions } from '@/services/permission';
import { useAuthStore } from '@/store/authStore';

export const Dashboard = () => {
  const { user } = useAuthStore();

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => getUsers({ limit: 1 }),
    enabled: !!user?.is_superuser,
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getRoles({ limit: 1 }),
  });

  const { data: permissions = [] } = useQuery({
    queryKey: ['permissions'],
    queryFn: () => getPermissions({ limit: 1 }),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">仪表盘</h1>

      <div className="mb-6">
        <Card>
          <h2 className="text-lg font-semibold mb-2">欢迎, {user?.username}!</h2>
          <p className="text-gray-600">
            邮箱: {user?.email} | 
            角色: {user?.roles.map(r => r.name).join(', ') || '无'}
          </p>
        </Card>
      </div>

      {user?.is_superuser && (
        <Row gutter={16}>
          <Col span={8}>
            <Card>
              <Statistic
                title="用户总数"
                value={users.length > 0 ? '...' : 0}
                prefix={<UserOutlined />}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic
                title="角色总数"
                value={roles.length > 0 ? '...' : 0}
                prefix={<TeamOutlined />}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic
                title="权限总数"
                value={permissions.length > 0 ? '...' : 0}
                prefix={<SafetyOutlined />}
              />
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
};

