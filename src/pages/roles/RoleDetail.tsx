/**
 * 角色详情页面
 */

import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, Form, Input, Button, Switch, message, Space, Tag, Checkbox } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { getRole, updateRole, assignPermissionToRole, removePermissionFromRole } from '@/services/role';
import { getPermissions } from '@/services/permission';
import { useAuthStore } from '@/store/authStore';
import { logger } from '@/utils/logger';
import type { RoleUpdate } from '@/types/role';

export const RoleDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const [form] = Form.useForm();

  const { data: role, isLoading } = useQuery({
    queryKey: ['role', id],
    queryFn: () => getRole(Number(id)),
    enabled: !!id,
  });

  const { data: permissions = [] } = useQuery({
    queryKey: ['permissions'],
    queryFn: () => getPermissions(),
  });

  const updateMutation = useMutation({
    mutationFn: (data: RoleUpdate) => updateRole(Number(id), data),
    onSuccess: (_, data) => {
      logger.info('Role updated', { roleId: Number(id), data });
      message.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['role', id] });
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
    onError: (error: any) => {
      logger.error('Update role failed', {
        roleId: Number(id),
        error: error.response?.data || error.message,
      });
      message.error(error.response?.data?.detail || '更新失败');
    },
  });

  const togglePermissionMutation = useMutation({
    mutationFn: ({ permissionId, assign }: { permissionId: number; assign: boolean }) => {
      if (assign) {
        return assignPermissionToRole(Number(id), permissionId);
      } else {
        return removePermissionFromRole(Number(id), permissionId);
      }
    },
    onSuccess: (_, variables) => {
      logger.info('Permission toggled for role', {
        roleId: Number(id),
        permissionId: variables.permissionId,
        action: variables.assign ? 'assigned' : 'removed',
      });
      message.success('操作成功');
      queryClient.invalidateQueries({ queryKey: ['role', id] });
    },
    onError: (error: any, variables) => {
      logger.error('Toggle permission failed', {
        roleId: Number(id),
        permissionId: variables.permissionId,
        error: error.response?.data || error.message,
      });
      message.error(error.response?.data?.detail || '操作失败');
    },
  });

  const handleUpdate = (values: RoleUpdate) => {
    logger.info('Update role attempt', { roleId: Number(id), values });
    updateMutation.mutate(values);
  };

  const handleTogglePermission = (permissionId: number, checked: boolean) => {
    logger.info('Toggle permission attempt', {
      roleId: Number(id),
      permissionId,
      assign: checked,
    });
    togglePermissionMutation.mutate({ permissionId, assign: checked });
  };

  if (isLoading) {
    return <div>加载中...</div>;
  }

  if (!role) {
    return <div>角色不存在</div>;
  }

  const rolePermissionIds = role.permissions.map((p) => p.id);

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/roles')}
        className="mb-4"
      >
        返回
      </Button>

      <div className="grid grid-cols-2 gap-4">
        <Card title="角色信息">
          <Form
            form={form}
            initialValues={{
              name: role.name,
              description: role.description,
              is_super_admin: role.is_super_admin,
            }}
            onFinish={handleUpdate}
            layout="vertical"
            disabled={!currentUser?.is_superuser}
          >
            <Form.Item
              name="name"
              label="角色名称"
              rules={[{ required: true, message: '请输入角色名称' }]}
            >
              <Input />
            </Form.Item>

            <Form.Item name="description" label="描述">
              <Input.TextArea rows={4} />
            </Form.Item>

            <Form.Item name="is_super_admin" label="超级管理员" valuePropName="checked">
              <Switch />
            </Form.Item>

            {currentUser?.is_superuser && (
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={updateMutation.isPending}>
                  更新
                </Button>
              </Form.Item>
            )}
          </Form>
        </Card>

        <Card title="权限管理">
          <div className="mb-4">
            <p className="mb-2">当前权限:</p>
            <Space wrap>
              {role.permissions.map((permission) => (
                <Tag key={permission.id}>{permission.name}</Tag>
              ))}
            </Space>
          </div>

          <div className="max-h-96 overflow-y-auto">
            <Space direction="vertical" className="w-full">
              {permissions.map((permission) => {
                const hasPermission = rolePermissionIds.includes(permission.id);
                return (
                  <div key={permission.id} className="flex items-center">
                    <Checkbox
                      checked={hasPermission}
                      onChange={(e) =>
                        handleTogglePermission(permission.id, e.target.checked)
                      }
                      disabled={!currentUser?.is_superuser}
                    >
                      <span className="ml-2">
                        {permission.name} ({permission.resource}:{permission.action})
                      </span>
                    </Checkbox>
                  </div>
                );
              })}
            </Space>
          </div>
        </Card>
      </div>
    </div>
  );
};

