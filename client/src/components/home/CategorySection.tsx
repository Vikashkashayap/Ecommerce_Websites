import { Link } from 'react-router-dom';
import type { Category } from '../../types';
import SectionHeader from '../ui/SectionHeader';
import PageSection from '../ui/PageSection';

const categoryStyles: Record<string, { icon: string; bg: string }> = {
  electronics: { icon: '📱', bg: 'bg-blue-50 hover:bg-blue-100' },
  fashion: { icon: '👗', bg: 'bg-pink-50 hover:bg-pink-100' },
  'home-living': { icon: '🏠', bg: 'bg-amber-50 hover:bg-amber-100' },
  sports: { icon: '⚽', bg: 'bg-green-50 hover:bg-green-100' },
  beauty: { icon: '💄', bg: 'bg-purple-50 hover:bg-purple-100' },
  books: { icon: '📚', bg: 'bg-orange-50 hover:bg-orange-100' },
};

interface CategorySectionProps {
  categories: Category[];
}

export default function CategorySection({ categories }: CategorySectionProps) {
  if (!categories.length) return null;

  return (
    <PageSection>
      <SectionHeader
        title="Shop by Category"
        subtitle="Browse our wide range of categories"
        viewAllLink="/products"
        centered
      />
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 sv-grid-cards">
        {categories.map((cat) => {
          const style = categoryStyles[cat.slug] || { icon: '🛍️', bg: 'bg-teal-50 hover:bg-teal-100' };
          return (
            <Link
              key={cat._id}
              to={`/products?category=${cat._id}`}
              className={`flex flex-col items-center justify-center min-h-[120px] p-4 md:p-5 rounded-2xl border border-transparent ${style.bg} hover:border-primary/20 hover:shadow-md transition-all group`}
            >
              <span className="text-3xl md:text-4xl mb-3 group-hover:scale-110 transition-transform">
                {style.icon}
              </span>
              <span className="text-xs md:text-sm font-semibold text-gray-800 text-center leading-tight group-hover:text-primary">
                {cat.name}
              </span>
            </Link>
          );
        })}
      </div>
    </PageSection>
  );
}
