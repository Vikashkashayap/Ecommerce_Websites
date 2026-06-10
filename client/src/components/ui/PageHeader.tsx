interface PageHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export default function PageHeader({ title, subtitle, className = '' }: PageHeaderProps) {
  return (
    <header className={`mb-8 md:mb-12 ${className}`}>
      <h1 className="sv-page-title">{title}</h1>
      {subtitle && <p className="sv-page-subtitle">{subtitle}</p>}
    </header>
  );
}
