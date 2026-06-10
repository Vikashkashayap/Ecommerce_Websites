import type { ReactNode } from 'react';
import Container from './Container';

interface PageSectionProps {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  /** Skip inner 1280px cap */
  fullWidth?: boolean;
  as?: 'section' | 'div';
}

export default function PageSection({
  children,
  className = '',
  containerClassName = '',
  fullWidth = false,
  as: Tag = 'section',
}: PageSectionProps) {
  return (
    <Tag className={`sv-section ${className}`}>
      <Container narrow={!fullWidth} className={containerClassName}>
        {children}
      </Container>
    </Tag>
  );
}
