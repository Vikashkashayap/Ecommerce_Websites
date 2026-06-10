import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import Spinner from '../../components/ui/Spinner';
import GradientStatCard from '../../components/dashboard/GradientStatCard';
import TopProductsPanel from '../../components/dashboard/TopProductsPanel';

const VENDOR_STATS = [
  { key: 'totalOrders', label: 'Total Orders', gradient: 'violet' },
  { key: 'ordersAwaiting', label: 'Orders Awaiting processing', gradient: 'amber' },
  { key: 'ordersProcessing', label: 'Orders Processing', gradient: 'indigo' },
  { key: 'ordersShipped', label: 'Orders Ready for pickup', gradient: 'sky' },
  { key: 'ordersDelivered', label: 'Orders Completed', gradient: 'emerald' },
  { key: 'ordersCancelled', label: 'Orders Canceled', gradient: 'fuchsia' },
  { key: 'totalProducts', label: 'Total Published Products', gradient: 'blue' },
  { key: 'totalCategories', label: 'Total Published Categories', gradient: 'teal' },
  { key: 'totalBrands', label: 'Total Published Brands', gradient: 'orange' },
  { key: 'totalReviews', label: 'Total Review & Ratings', gradient: 'gold' },
  { key: 'totalUsers', label: 'Total Customers', gradient: 'rose' },
  { key: 'outOfStock', label: 'Total Out of Stock Products', gradient: 'red' },
] as const;

export default function VendorDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['vendor-dashboard'],
    queryFn: async () => (await api.get('/vendor/dashboard')).data.data,
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      {stats?.vendor?.storeName && (
        <div className="mb-2">
          <h1 className="text-xl font-bold text-gray-900">{stats.vendor.storeName}</h1>
          <p className="text-sm text-gray-500 mt-1">Store dashboard overview</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {VENDOR_STATS.map((card) => (
          <GradientStatCard
            key={card.key}
            label={card.label}
            value={stats?.[card.key] ?? 0}
            gradient={card.gradient}
          />
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <TopProductsPanel
          title="Top 10 Selling Products"
          products={stats?.topSellingProducts || []}
          type="sales"
        />
        <TopProductsPanel
          title="Top 10 Rating Products"
          products={stats?.topRatedProducts || []}
          type="rating"
        />
      </div>
    </div>
  );
}
