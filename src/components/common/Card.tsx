// src/components/common/Card.tsx
import React from 'react';
import { useTheme } from '../../hooks/useTheme';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'lg',
  ...props
}) => {
  const { theme } = useTheme();

  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={`
        ${paddingClasses[padding]}
        rounded-2xl border transition-colors duration-200
        ${className}
      `}
      style={{
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.border,

      }}
      {...props}
    >
      {children}
    </div>
  );
};