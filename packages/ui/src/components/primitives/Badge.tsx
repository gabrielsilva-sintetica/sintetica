'use client';

import React from 'react';
import { cn } from '../../lib/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'ok' | 'danger' | 'warm' | 'accent' | 'neutral';
  dot?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'neutral', dot, children, ...props }, ref) => {
    return (
      <span ref={ref} className={cn('s-badge', `s-badge--${variant}`, className)} {...props}>
        {dot ? (
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: 'currentColor',
            }}
            aria-hidden="true"
          />
        ) : null}
        <span>{children}</span>
      </span>
    );
  }
);

Badge.displayName = 'Badge';
