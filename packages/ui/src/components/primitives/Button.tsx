'use client';

import React from 'react';
import { cn } from '../../lib/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, icon, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn('s-btn', `s-btn--${variant}`, `s-btn--${size}`, className)}
        {...props}
      >
        {loading ? (
          <span
            className="s-status-dot-wrap"
            aria-hidden="true"
            style={{ width: '16px', height: '16px', display: 'inline-flex' }}
          >
            <span
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                border: '2px solid currentColor',
                borderTopColor: 'transparent',
                animation: 's-spin 0.8s linear infinite',
              }}
            />
          </span>
        ) : icon ? (
          <span className="s-btn-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <span>{children}</span>
      </button>
    );
  }
);

Button.displayName = 'Button';
