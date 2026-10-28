'use client';

import React from 'react';
import { cn } from '../../lib/cn';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  circle?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  borderRadius,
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
        borderRadius: circle ? '50%' : (borderRadius ?? undefined),
        ...style,
      }}
      {...props}
    />
  );
};
