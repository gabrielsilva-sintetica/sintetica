'use client';

import React from 'react';
import { cn } from '../../lib/cn';

export type StatusVariant = 'ok' | 'danger' | 'accent' | 'idle';

export interface StatusDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: StatusVariant;
  pulse?: boolean;
  label?: string;
}

export const StatusDot: React.FC<StatusDotProps> = ({
  status = 'ok',
  pulse = true,
  label,
  className,
  ...props
}) => {
  return (
    <span
      className={cn('s-status-dot-wrap', className)}
      title={label}
      aria-label={label}
      role={label ? 'status' : undefined}
      {...props}
    >
      {pulse ? <span className={cn('s-status-dot--pulse', `s-status-dot--${status}`)} /> : null}
      <span className={cn('s-status-dot', `s-status-dot--${status}`)} />
    </span>
  );
};

export const Pulse: React.FC<{ status?: StatusVariant; className?: string }> = ({
  status = 'accent',
  className,
}) => {
  return <StatusDot status={status} pulse={true} className={className} />;
};
