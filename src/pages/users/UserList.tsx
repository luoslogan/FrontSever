/**
 * 用户列表页面
 */

import { Table, Button, Space, Tag, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getUsers, updateUser } from '@/services/user';
import { useAuthStore } from '@/store/authStore';
import { logger } from '@/utils/logger';
import type { UserResponse } from '@/types/user';
import { useState } from 'react';

export const UserList = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const [pagination, setPagination] = useState({ skip: 0, limit: 10 });

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users', pagination],
    queryFn: () => getUsers(pagination),
    enabled: !!currentUser?.is_superuser,
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ userId, data }: { userId: number; data: any }) =>
      updateUser(userId, data),
    onSuccess: (_, variables) => {
      logger.info('User status updated', { userId: variables.userId, data: variables.data });
      message.success('操作成功');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (error: any, variables) => {
      logger.error('User status update failed', {
        userId: variables.userId,
        error: error.response?.data || error.message,
      });
      message.error(error.response?.data?.detail || '操作失败');
    },
  });

  const handleToggleActive = (user: UserResponse) => {
    logger.info('Toggle user active status', {
      userId: user.id,
      username: user.username,
      newStatus: !user.is_active,
    });
    updateUserMutation.mutate({
      userId: user.id,
      data: { is_active: !user.is_active },
    });
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '全名',
      dataIndex: 'full_name',
      key: 'full_name',
    },
    {
      title: '角色',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: UserResponse['roles']) => (
        <Space>
          {roles.map((role) => (
            <Tag key={role.id} color={role.is_super_admin ? 'red' : 'blue'}>
              {role.name}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? '激活' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: UserResponse) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => navigate(`/users/${record.id}`)}
          >
            查看
          </Button>
          <Popconfirm
            title={`确定要${record.is_active ? '禁用' : '激活'}该用户吗？`}
            onConfirm={() => handleToggleActive(record)}
          >
            <Button type="link" danger>
              {record.is_active ? '禁用' : '激活'}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (!currentUser?.is_superuser) {
    return <div>您没有权限访问此页面</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">用户管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/users/new')}
        >
          新建用户
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={isLoading}
        pagination={{
          current: Math.floor(pagination.skip / pagination.limit) + 1,
          pageSize: pagination.limit,
          total: users.length,
          onChange: (page, pageSize) => {
            setPagination({
              skip: (page - 1) * pageSize,
              limit: pageSize,
            });
          },
        }}
      />
    </div>
  );
};

