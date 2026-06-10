import type { Product } from '../../types';
import ProductCard from './ProductCard';
import Spinner from '../ui/Spinner';
import SectionHeader from '../ui/SectionHeader';
import PageSection from '../ui/PageSection';

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
  hideIfEmpty?: boolean;
  viewAllLink?: string;
  centered?: boolean;
  /** Skip section wrapper when embedded inside another page layout */
  embedded?: boolean;
}

export default function ProductGrid({
  products,
  isLoading,
  title,
  subtitle,
  hideIfEmpty = false,
  viewAllLink,
  centered = false,
  embedded = false,
}: ProductGridProps) {
  if (isLoading) return <Spinner />;
  if (!products.length) return hideIfEmpty ? null : null;

  const content = (
    <>
      {(title || subtitle) && (
        <SectionHeader
          title={title!}
          subtitle={subtitle}
          viewAllLink={viewAllLink}
          centered={centered}
        />
      )}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 sv-grid-cards">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </>
  );

  if (embedded) return <div>{content}</div>;
  return <PageSection>{content}</PageSection>;
}
