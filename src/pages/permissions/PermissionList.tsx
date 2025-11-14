/**
 * 权限列表页面
 */

import { Table, Button, Space, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPermissions, deletePermission } from '@/services/permission';
import { useAuthStore } from '@/store/authStore';
import { logger } from '@/utils/logger';
import type { PermissionResponse } from '@/types/permission';
import { useState } from 'react';
import { PermissionModal } from '@/components/permissions/PermissionModal';

export const PermissionList = () => {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const [pagination, setPagination] = useState({ skip: 0, limit: 10 });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPermission, setEditingPermission] = useState<PermissionResponse | null>(null);

  const { data: permissions = [], isLoading } = useQuery({
    queryKey: ['permissions', pagination],
    queryFn: () => getPermissions(pagination),
  });

  const deleteMutation = useMutation({
    mutationFn: deletePermission,
    onSuccess: (_, permissionId) => {
      logger.info('Permission deleted', { permissionId });
      message.success('删除成功');
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
    },
    onError: (error: any, permissionId) => {
      logger.error('Delete permission failed', {
        permissionId,
        error: error.response?.data || error.message,
      });
      message.error(error.response?.data?.detail || '删除失败');
    },
  });

  const handleDelete = (permissionId: number) => {
    logger.info('Delete permission attempt', { permissionId });
    deleteMutation.mutate(permissionId);
  };

  const handleEdit = (permission: PermissionResponse) => {
    setEditingPermission(permission);
    setModalVisible(true);
  };

  const handleCreate = () => {
    setEditingPermission(null);
    setModalVisible(true);
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setEditingPermission(null);
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '权限名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '资源',
      dataIndex: 'resource',
      key: 'resource',
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: PermissionResponse) => (
        <Space>
          {currentUser?.is_superuser && (
            <>
              <Button
                type="link"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
              >
                编辑
              </Button>
              <Popconfirm
                title="确定要删除该权限吗？"
                onConfirm={() => handleDelete(record.id)}
              >
                <Button type="link" danger icon={<DeleteOutlined />}>
                  删除
                </Button>
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">权限管理</h1>
        {currentUser?.is_superuser && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleCreate}
          >
            新建权限
          </Button>
        )}
      </div>

      <Table
        columns={columns}
        dataSource={permissions}
        rowKey="id"
        loading={isLoading}
        pagination={{
          current: Math.floor(pagination.skip / pagination.limit) + 1,
          pageSize: pagination.limit,
          total: permissions.length,
          onChange: (page, pageSize) => {
            setPagination({
              skip: (page - 1) * pageSize,
              limit: pageSize,
            });
          },
        }}
      />

      <PermissionModal
        visible={modalVisible}
        permission={editingPermission}
        onClose={handleModalClose}
      />
    </div>
  );
};

