import React, { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', isLoading = false, icon, className = '', ...props }, ref) => {
    const baseClasses = 'btn-base font-medium transition-all duration-200';
    
    const variantClasses = {
      primary: 'btn-primary',
      ghost: 'btn-ghost',
      danger: 'btn-danger',
      success: 'bg-green-600 text-white hover:bg-green-700',
    };

    const sizeClasses = {
      sm: 'px-2 py-1 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-3 text-base',
    };

    const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

    return (
      <button
        ref={ref}
        className={classes}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading ? (
          <>
            <span className="animate-spin mr-2">⏳</span>
            {props.children}
          </>
        ) : (
          <>
            {icon && <span className="mr-2">{icon}</span>}
            {props.children}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
