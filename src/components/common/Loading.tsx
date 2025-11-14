/**
 * 加载组件
 */

import { Spin } from 'antd';

interface LoadingProps {
  size?: 'small' | 'default' | 'large';
  tip?: string;
  fullScreen?: boolean;
}

export const Loading = ({ size = 'large', tip = '加载中...', fullScreen = false }: LoadingProps) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50">
        <Spin size={size} tip={tip} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-8">
      <Spin size={size} tip={tip} />
    </div>
  );
};

