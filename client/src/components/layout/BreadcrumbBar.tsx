import { Link } from 'react-router-dom';

interface BreadcrumbBarProps {
  items: { label: string; to?: string }[];
  title: string;
}

export default function BreadcrumbBar({ items, title }: BreadcrumbBarProps) {
  return (
    <div className="bg-[#eef6f2] border-b border-[#d4e8df]">
      <div className="sv-container py-4">
        <div className="sv-content flex flex-wrap items-center justify-between gap-4">
          <nav className="text-sm" aria-label="Breadcrumb">
            {items.map((item, i) => (
              <span key={item.label}>
                {i > 0 && <span className="text-gray-400 mx-2">/</span>}
                {item.to ? (
                  <Link to={item.to} className="text-[#c47a2c] hover:underline font-medium">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-primary font-medium">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">{title}</h1>
        </div>
      </div>
    </div>
  );
}
