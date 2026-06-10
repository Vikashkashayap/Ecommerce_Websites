import type { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  className?: string;
  /** When false, children span full container width (no 1280px inner cap). */
  narrow?: boolean;
  as?: 'div' | 'section' | 'header' | 'footer';
}

export default function Container({
  children,
  className = '',
  narrow = true,
  as: Tag = 'div',
}: ContainerProps) {
  return (
    <Tag className={`sv-container ${className}`}>
      {narrow ? <div className="sv-content">{children}</div> : children}
    </Tag>
  );
}
