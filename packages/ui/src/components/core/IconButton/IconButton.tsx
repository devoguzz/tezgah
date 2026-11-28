import React from 'react';
import { Button, type ButtonProps } from '../Button';

export interface IconButtonProps extends Omit<ButtonProps, 'iconOnly' | 'leftIcon' | 'rightIcon'> {
  'aria-label': string;
  icon: React.ReactNode;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, variant = 'secondary', size = 'md', ...props }, ref) => {
    return (
      <Button ref={ref} variant={variant} size={size} iconOnly {...props}>
        {icon}
      </Button>
    );
  },
);
IconButton.displayName = 'IconButton';
