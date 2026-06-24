import React from 'react';
import { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export const Container: React.FC<ContainerProps> = ({ children, className = '' }) => {
  return (
    <div className={`container-app ${className}`}>
      {children}
    </div>
  );
};

Container.displayName = 'Container';

export default Container;
