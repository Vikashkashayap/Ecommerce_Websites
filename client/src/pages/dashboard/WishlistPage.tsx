import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import ProductGrid from '../../components/products/ProductGrid';
import type { Product } from '../../types';
import Spinner from '../../components/ui/Spinner';

export default function WishlistPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => (await api.get('/wishlist')).data.data,
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="sv-dashboard-page">
      <div className="sv-dashboard-header">
        <h1>My Wishlist</h1>
      </div>
      <ProductGrid products={(data?.products as Product[]) || []} embedded />
    </div>
  );
}
