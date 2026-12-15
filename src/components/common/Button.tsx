// src/components/common/Button.tsx
import React from 'react';
import { Loader2 } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  isLoading?: boolean;
  children: React.ReactNode;
  component?: React.ElementType;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  disabled,
  className = '',
  component,
  ...props
}) => {
  const { theme } = useTheme();
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const variantClasses = {
    primary: 'border hover:brightness-95',
    secondary: 'border hover:bg-[color-mix(in_srgb,var(--app-primary)_8%,transparent)]',
    ghost: 'border border-transparent hover:bg-[var(--app-surface-variant)]',
  };

  const Component = component || 'button';
  return (
    <Component
      className={`
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${fullWidth ? 'w-full' : ''}
        rounded-pill font-medium transition-all duration-200
        flex items-center justify-center gap-2
        disabled:opacity-50 disabled:cursor-not-allowed
        active:scale-[0.98]
        ${className}
      `}
      disabled={disabled || isLoading}
      style={{
        backgroundColor: variant === 'primary' ? theme.colors.primary : 
                       variant === 'secondary' ? 'transparent' : 'transparent',
        borderColor: variant === 'primary' ? theme.colors.primary : 
                    variant === 'secondary' ? theme.colors.primary : 'transparent',
        color: variant === 'primary' ? theme.colors.onPrimary : 
               variant === 'secondary' ? theme.colors.primary : theme.colors.textSecondary,
      }}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading...
        </>
      ) : (
        children
      )}
    </Component>
  );
};