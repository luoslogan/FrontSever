/**
 * 通用按钮组件
 */

import { Button as AntButton, ButtonProps as AntButtonProps } from 'antd';
import { forwardRef } from 'react';

export interface ButtonProps extends AntButtonProps {
  // 可以扩展自定义属性
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, ...props }, ref) => {
    return (
      <AntButton ref={ref} {...props}>
        {children}
      </AntButton>
    );
  }
);

Button.displayName = 'Button';

