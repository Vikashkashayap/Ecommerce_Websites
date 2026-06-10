import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { formatPrice } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';

const statusVariant: Record<string, 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
  processing: 'warning',
  shipped: 'info',
  delivered: 'success',
  cancelled: 'danger',
};

export default function MyOrders() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => (await api.get('/orders/my')).data.data,
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="sv-dashboard-page">
      <div className="sv-dashboard-header">
        <h1>My Orders</h1>
      </div>
      {!orders?.length ? (
        <p className="text-gray-500">No orders yet</p>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order: {
            _id: string; orderNumber: string; items: { name: string; image: string; quantity: number; price: number }[];
            orderStatus: string; totalPrice: number; createdAt: string; trackingNumber?: string;
          }) => (
            <div key={order._id} className="sv-card">
              <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                <div>
                  <p className="font-semibold">{order.orderNumber}</p>
                  <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <Badge variant={statusVariant[order.orderStatus]}>{order.orderStatus}</Badge>
              </div>
              <div className="space-y-2">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <img src={item.image} alt="" className="w-12 h-12 rounded-lg object-cover" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center mt-4 pt-4 border-t">
                <div>
                  {order.trackingNumber && <p className="text-xs text-gray-500">Tracking: {order.trackingNumber}</p>}
                </div>
                <p className="font-bold text-primary">{formatPrice(order.totalPrice)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
