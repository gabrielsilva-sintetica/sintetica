'use client';

import React from 'react';
import { cn } from '../../lib/cn';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string | number;
  height?: string | number;
  circle?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  circle,
  className,
  style,
  ...props
}) => {
  return (
    <div
      aria-hidden="true"
      className={cn('s-skeleton', className)}
      style={{
        width: width ?? '100%',
        height: height ?? '1rem',
        borderRadius: circle ? '50%' : undefined,
        ...style,
      }}
      {...props}
    />
  );
};
