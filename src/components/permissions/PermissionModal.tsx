/**
 * 权限创建/编辑模态框
 */

import { Modal, Form, Input, message } from 'antd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createPermission, updatePermission } from '@/services/permission';
import { logger } from '@/utils/logger';
import type { PermissionResponse, PermissionCreate, PermissionUpdate } from '@/types/permission';

interface PermissionModalProps {
  visible: boolean;
  permission: PermissionResponse | null;
  onClose: () => void;
}

export const PermissionModal = ({ visible, permission, onClose }: PermissionModalProps) => {
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: PermissionCreate) => createPermission(data),
    onSuccess: (_, data) => {
      logger.info('Permission created', { name: data.name, resource: data.resource });
      message.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
      onClose();
      form.resetFields();
    },
    onError: (error: any) => {
      logger.error('Create permission failed', {
        error: error.response?.data || error.message,
      });
      message.error(error.response?.data?.detail || '创建失败');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: PermissionUpdate }) =>
      updatePermission(id, data),
    onSuccess: (_, variables) => {
      logger.info('Permission updated', { permissionId: variables.id, data: variables.data });
      message.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
      onClose();
      form.resetFields();
    },
    onError: (error: any, variables) => {
      logger.error('Update permission failed', {
        permissionId: variables.id,
        error: error.response?.data || error.message,
      });
      message.error(error.response?.data?.detail || '更新失败');
    },
  });

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      if (permission) {
        // 更新
        logger.info('Update permission attempt', { permissionId: permission.id, values });
        updateMutation.mutate({
          id: permission.id,
          data: values,
        });
      } else {
        // 创建
        const permissionData: PermissionCreate = {
          ...values,
          name: `${values.resource}:${values.action}`,
        };
        logger.info('Create permission attempt', { data: permissionData });
        createMutation.mutate(permissionData);
      }
    });
  };

  return (
    <Modal
      title={permission ? '编辑权限' : '新建权限'}
      open={visible}
      onOk={handleSubmit}
      onCancel={onClose}
      confirmLoading={createMutation.isPending || updateMutation.isPending}
    >
      <Form
        form={form}
        initialValues={
          permission
            ? {
                resource: permission.resource,
                action: permission.action,
                description: permission.description,
              }
            : {}
        }
        layout="vertical"
      >
        <Form.Item
          name="resource"
          label="资源"
          rules={[{ required: true, message: '请输入资源名称' }]}
        >
          <Input placeholder="例如: users" />
        </Form.Item>

        <Form.Item
          name="action"
          label="操作"
          rules={[{ required: true, message: '请输入操作名称' }]}
        >
          <Input placeholder="例如: read, write, delete" />
        </Form.Item>

        <Form.Item name="description" label="描述">
          <Input.TextArea rows={3} placeholder="权限描述（可选）" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

