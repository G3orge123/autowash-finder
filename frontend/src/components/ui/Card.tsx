import React, { ReactNode, HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'outlined';
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  variant = 'default',
  hover = false,
  ...props
}) => {
  const baseClasses = variant === 'outlined'
    ? 'border border-gray-200 rounded-lg p-6'
    : 'card';
  
  const hoverClasses = hover ? 'cursor-pointer transition-shadow hover:shadow-lg' : '';

  return (
    <div className={`${baseClasses} ${hoverClasses} ${className}`} {...props}>
      {children}
    </div>
  );
};

Card.displayName = 'Card';

export default Card;
