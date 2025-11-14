/**
 * 角色列表页面
 */

import { Table, Button, Space, Tag, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getRoles, deleteRole } from '@/services/role';
import { useAuthStore } from '@/store/authStore';
import { logger } from '@/utils/logger';
import type { RoleListResponse } from '@/types/role';
import { useState } from 'react';

export const RoleList = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const [pagination, setPagination] = useState({ skip: 0, limit: 10 });

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['roles', pagination],
    queryFn: () => getRoles(pagination),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteRole,
    onSuccess: (_, roleId) => {
      logger.info('Role deleted', { roleId });
      message.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
    onError: (error: any, roleId) => {
      logger.error('Delete role failed', {
        roleId,
        error: error.response?.data || error.message,
      });
      message.error(error.response?.data?.detail || '删除失败');
    },
  });

  const handleDelete = (roleId: number) => {
    logger.info('Delete role attempt', { roleId });
    deleteMutation.mutate(roleId);
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '类型',
      dataIndex: 'is_super_admin',
      key: 'is_super_admin',
      render: (isSuperAdmin: boolean) => (
        <Tag color={isSuperAdmin ? 'red' : 'blue'}>
          {isSuperAdmin ? '超级管理员' : '普通角色'}
        </Tag>
      ),
    },
    {
      title: '权限数量',
      dataIndex: 'permission_count',
      key: 'permission_count',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: RoleListResponse) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => navigate(`/roles/${record.id}`)}
          >
            查看
          </Button>
          {currentUser?.is_superuser && (
            <Popconfirm
              title="确定要删除该角色吗？"
              onConfirm={() => handleDelete(record.id)}
            >
              <Button type="link" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">角色管理</h1>
        {currentUser?.is_superuser && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/roles/new')}
          >
            新建角色
          </Button>
        )}
      </div>

      <Table
        columns={columns}
        dataSource={roles}
        rowKey="id"
        loading={isLoading}
        pagination={{
          current: Math.floor(pagination.skip / pagination.limit) + 1,
          pageSize: pagination.limit,
          total: roles.length,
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

