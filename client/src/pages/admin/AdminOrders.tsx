import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatPrice } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';

const statuses = ['processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('');

  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin-orders', filter],
    queryFn: async () => (await api.get('/orders/all', { params: filter ? { status: filter } : {} })).data.data,
  });

  const updateStatus = async (id: string, status: string) => {
    await api.put(`/orders/${id}/status`, { status });
    toast.success('Status updated');
    queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Orders</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-4 py-2 border rounded-lg text-sm">
          <option value="">All Status</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="flex flex-col gap-4">
        {orders?.map((order: {
          _id: string; orderNumber: string; user: { name: string; email: string };
          orderStatus: string; totalPrice: number; createdAt: string; items: { name: string }[];
        }) => (
          <div key={order._id} className="sv-card">
            <div className="flex flex-wrap justify-between gap-4 mb-4">
              <div>
                <p className="font-semibold">{order.orderNumber}</p>
                <p className="text-sm text-gray-500">{order.user?.name} - {order.user?.email}</p>
                <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">{formatPrice(order.totalPrice)}</p>
                <Badge>{order.orderStatus}</Badge>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-3">{order.items.map((i) => i.name).join(', ')}</p>
            <div className="flex gap-2">
              {statuses.filter((s) => s !== order.orderStatus).map((s) => (
                <button key={s} onClick={() => updateStatus(order._id, s)} className="px-3 py-1 text-xs border rounded-lg hover:bg-gray-50 capitalize">
                  Mark {s}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
