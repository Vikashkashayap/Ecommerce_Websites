import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { formatPrice } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';

export default function VendorCustomers() {
  const { data: customers, isLoading } = useQuery({
    queryKey: ['vendor-customers'],
    queryFn: async () => (await api.get('/vendor/customers')).data.data,
  });

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Customers</h1>
      <div className="sv-card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-4">Name</th>
              <th className="text-left p-4">Email</th>
              <th className="text-left p-4">Orders</th>
              <th className="text-left p-4">Total Spent</th>
              <th className="text-left p-4">Last Order</th>
              <th className="text-left p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {customers?.length ? customers.map((c: {
              _id: string;
              name: string;
              email: string;
              orderCount: number;
              totalSpent: number;
              lastOrder: string;
              isBlocked?: boolean;
            }) => (
              <tr key={c._id} className="border-b">
                <td className="p-4">{c.name}</td>
                <td className="p-4">{c.email}</td>
                <td className="p-4">{c.orderCount}</td>
                <td className="p-4">{formatPrice(c.totalSpent)}</td>
                <td className="p-4">{new Date(c.lastOrder).toLocaleDateString()}</td>
                <td className="p-4">
                  {c.isBlocked ? <Badge variant="danger">Blocked</Badge> : <Badge variant="success">Active</Badge>}
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">No customers yet</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
