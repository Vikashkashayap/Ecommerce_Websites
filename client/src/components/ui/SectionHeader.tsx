import { Link } from 'react-router-dom';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  viewAllLink?: string;
  viewAllLabel?: string;
  centered?: boolean;
}

export default function SectionHeader({
  title,
  subtitle,
  viewAllLink,
  viewAllLabel = 'View all',
  centered = false,
}: SectionHeaderProps) {
  return (
    <div
      className={`flex flex-col gap-3 mb-8 md:mb-12 ${
        centered ? 'text-center items-center' : 'sm:flex-row sm:items-end sm:justify-between'
      }`}
    >
      <div className={centered ? 'max-w-xl mx-auto' : ''}>
        <h2 className="sv-section-title">{title}</h2>
        {subtitle && <p className="sv-body text-sm md:text-base mt-2">{subtitle}</p>}
      </div>
      {viewAllLink && !centered && (
        <Link
          to={viewAllLink}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors shrink-0"
        >
          {viewAllLabel}
          <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}
