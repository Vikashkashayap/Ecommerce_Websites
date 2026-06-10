import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FiShoppingBag, FiHeart, FiMapPin, FiStar, FiArrowRight } from 'react-icons/fi';
import api from '../../services/api';
import { useAppSelector } from '../../hooks/useAppDispatch';
import { formatPrice } from '../../utils/format';

const statCards = [
  { to: '/dashboard/orders', icon: FiShoppingBag, label: 'Orders', key: 'orders' as const },
  { to: '/dashboard/wishlist', icon: FiHeart, label: 'Wishlist', key: 'wishlist' as const },
  { to: '/dashboard/addresses', icon: FiMapPin, label: 'Addresses', key: 'addresses' as const },
  { to: '/dashboard/reviews', icon: FiStar, label: 'Reviews', key: 'reviews' as const },
];

export default function CustomerDashboard() {
  const { user } = useAppSelector((s) => s.auth);
  const { data: orders } = useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => (await api.get('/orders/my')).data.data,
  });

  const recentOrders = orders?.slice(0, 3) || [];

  const counts: Record<string, string | number> = {
    orders: orders?.length || 0,
    wishlist: '—',
    addresses: '—',
    reviews: '—',
  };

  return (
    <div className="sv-dashboard-page">
      <div className="sv-dashboard-welcome">
        <div>
          <p className="text-sm font-medium text-primary mb-2">Dashboard Overview</p>
          <h1 className="sv-dashboard-welcome-title">Welcome, {user?.name}!</h1>
          <p className="sv-dashboard-welcome-subtitle">
            Manage your orders, wishlist, and account settings
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 sv-grid-cards">
        {statCards.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="sv-stat-card group hover:border-primary/20 hover:shadow-[var(--shadow-card-hover)]"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <item.icon size={22} />
              </div>
              <FiArrowRight
                size={18}
                className="text-gray-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all"
              />
            </div>
            <p className="text-3xl font-bold text-gray-900 leading-none">{counts[item.key]}</p>
            <p className="text-sm text-gray-500 mt-2 font-medium">{item.label}</p>
          </Link>
        ))}
      </div>

      <div className="sv-card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
          {recentOrders.length > 0 && (
            <Link to="/dashboard/orders" className="text-sm font-semibold text-primary hover:text-primary-dark">
              View all
            </Link>
          )}
        </div>
        {recentOrders.length === 0 ? (
          <div className="text-center py-10 px-4 rounded-xl bg-gray-50 border border-dashed border-gray-200">
            <FiShoppingBag size={32} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-600 font-medium mb-1">No orders yet</p>
            <p className="text-sm text-gray-500 mb-5">Start shopping to see your orders here</p>
            <Link
              to="/products"
              className="inline-flex h-10 items-center px-6 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dark transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-gray-100">
            {recentOrders.map((order: { _id: string; orderNumber: string; totalPrice: number; orderStatus: string; createdAt: string }) => (
              <div key={order._id} className="flex justify-between items-center py-4 first:pt-0 last:pb-0">
                <div>
                  <p className="font-semibold text-sm text-gray-900">{order.orderNumber}</p>
                  <p className="text-xs text-gray-500 mt-1">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm text-gray-900">{formatPrice(order.totalPrice)}</p>
                  <span className="text-xs capitalize text-primary font-medium">{order.orderStatus}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
