/**
 * 用户详情页面
 */

import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, Form, Input, Button, Switch, message, Space, Tag, Checkbox } from 'antd';
import { UserOutlined, MailOutlined, LockOutlined } from '@ant-design/icons';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { getUser, updateUser, assignRolesToUser } from '@/services/user';
import { getRoles } from '@/services/role';
import { register } from '@/services/auth';
import { useAuthStore } from '@/store/authStore';
import { logger } from '@/utils/logger';
import type { UserUpdate, UserRoleAssign } from '@/types/user';
import type { UserRegister } from '@/types/auth';

export const UserDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const [form] = Form.useForm();
  const [roleForm] = Form.useForm();

  const isNewUser = id === 'new';

  const { data: user, isLoading } = useQuery({
    queryKey: ['user', id],
    queryFn: () => getUser(Number(id)),
    enabled: !isNewUser && !!id && !!currentUser?.is_superuser,
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getRoles(),
    enabled: !!currentUser?.is_superuser,
  });

  const updateMutation = useMutation({
    mutationFn: (data: UserUpdate) => updateUser(Number(id!), data),
    onSuccess: (_, data) => {
      logger.info('User updated', { userId: Number(id!), data });
      message.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['user', id] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (error: any) => {
      logger.error('User update failed', {
        userId: Number(id!),
        error: error.response?.data || error.message,
      });
      message.error(error.response?.data?.detail || '更新失败');
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: UserRegister) => register(data),
    onSuccess: (userData) => {
      logger.info('User created', { userId: userData.id, username: userData.username });
      message.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      // 创建成功后跳转到用户详情页
      navigate(`/users/${userData.id}`);
    },
    onError: (error: any) => {
      logger.error('User creation failed', {
        error: error.response?.data || error.message,
      });
      message.error(error.response?.data?.detail || '创建失败');
    },
  });

  const assignRolesMutation = useMutation({
    mutationFn: (data: UserRoleAssign) => assignRolesToUser(Number(id!), data),
    onSuccess: (_, data) => {
      logger.info('Roles assigned to user', { userId: Number(id!), roleIds: data.role_ids });
      message.success('角色分配成功');
      queryClient.invalidateQueries({ queryKey: ['user', id] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || '角色分配失败');
    },
  });

  const handleCreate = (values: { username: string; email: string; password: string; full_name?: string }) => {
    const createData: UserRegister = {
      username: values.username,
      email: values.email,
      password: values.password,
      full_name: values.full_name,
    };
    createMutation.mutate(createData);
  };

  const handleUpdate = (values: UserUpdate) => {
    updateMutation.mutate(values);
  };

  const handleAssignRoles = (values: UserRoleAssign) => {
    if (!isNewUser) {
      assignRolesMutation.mutate(values);
    }
  };

  if (!currentUser?.is_superuser) {
    return <div>您没有权限访问此页面</div>;
  }

  // 新建用户模式
  if (isNewUser) {
    return (
      <div>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/users')}
          className="mb-4"
        >
          返回
        </Button>

        <Card title="新建用户">
          <Form
            form={form}
            onFinish={handleCreate}
            layout="vertical"
            autoComplete="off"
          >
            <Form.Item
              name="username"
              label="用户名"
              rules={[
                { required: true, message: '请输入用户名' },
                { min: 3, max: 50, message: '用户名长度为3-50个字符' },
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="用户名"
              />
            </Form.Item>

            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '请输入有效的邮箱地址' },
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="邮箱"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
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

            <Form.Item name="full_name" label="全名">
              <Input placeholder="全名（可选）" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending}>
                创建用户
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return <div>加载中...</div>;
  }

  if (!user) {
    return <div>用户不存在</div>;
  }

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/users')}
        className="mb-4"
      >
        返回
      </Button>

      <div className="grid grid-cols-2 gap-4">
        <Card title="用户信息">
          <Form
            form={form}
            initialValues={{
              email: user.email,
              full_name: user.full_name,
              is_active: user.is_active,
            }}
            onFinish={handleUpdate}
            layout="vertical"
          >
            <Form.Item label="用户名">
              <Input value={user.username} disabled />
            </Form.Item>

            <Form.Item
              name="email"
              label="邮箱"
              rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}
            >
              <Input />
            </Form.Item>

            <Form.Item name="full_name" label="全名">
              <Input />
            </Form.Item>

            <Form.Item name="is_active" label="状态" valuePropName="checked">
              <Switch />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={updateMutation.isPending}>
                更新
              </Button>
            </Form.Item>
          </Form>
        </Card>

        <Card title="角色管理">
          <div className="mb-4">
            <p className="mb-2">当前角色:</p>
            <Space>
              {user.roles.map((role) => (
                <Tag key={role.id} color={role.is_super_admin ? 'red' : 'blue'}>
                  {role.name}
                </Tag>
              ))}
            </Space>
          </div>

          <Form
            form={roleForm}
            initialValues={{
              role_ids: user.roles.map((r) => r.id),
            }}
            onFinish={handleAssignRoles}
            layout="vertical"
          >
            <Form.Item
              name="role_ids"
              label="分配角色"
            >
              <Checkbox.Group>
                <Space direction="vertical" className="w-full">
                  {roles.map((role) => (
                    <Checkbox key={role.id} value={role.id}>
                      <span className="ml-2">
                        {role.name}
                        {role.is_super_admin && (
                          <Tag color="red" className="ml-2">超级管理员</Tag>
                        )}
                      </span>
                    </Checkbox>
                  ))}
                </Space>
              </Checkbox.Group>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={assignRolesMutation.isPending}
              >
                保存角色
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  );
};

