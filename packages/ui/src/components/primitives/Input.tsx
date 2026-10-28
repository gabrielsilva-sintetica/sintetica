'use client';

import React, { useId } from 'react';
import { cn } from '../../lib/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, icon, id: customId, ...props }, ref) => {
    const generatedId = useId();
    const id = customId || generatedId;
    const errorId = `${id}-error`;
    const helperId = `${id}-helper`;

    return (
      <div className="s-input-group">
        {label ? (
          <label htmlFor={id} className="s-input-label">
            {label}
          </label>
        ) : null}
        <div className="s-input-wrapper">
          {icon ? (
            <span
              style={{
                position: 'absolute',
                left: '12px',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
              }}
              aria-hidden="true"
            >
              {icon}
            </span>
          ) : null}
          <input
            id={id}
            ref={ref}
            className={cn('s-input', error && 's-input--error', icon && 'pl-10', className)}
            style={icon ? { paddingLeft: '38px' } : undefined}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            {...props}
          />
        </div>
        {error ? (
          <span id={errorId} className="s-input-error-msg" role="alert">
            {error}
          </span>
        ) : helperText ? (
          <span id={helperId} style={{ fontSize: 'var(--step--2)', color: 'var(--text-muted)' }}>
            {helperText}
          </span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
