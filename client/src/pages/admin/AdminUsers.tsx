import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get('/admin/users')).data.data,
  });

  const toggleBlock = async (id: string, isBlocked: boolean) => {
    await api.put(`/admin/users/${id}/block`, { isBlocked: !isBlocked });
    toast.success(isBlocked ? 'User unblocked' : 'User blocked');
    queryClient.invalidateQueries({ queryKey: ['admin-users'] });
  };

  const deleteUser = async (id: string) => {
    if (!confirm('Delete this user?')) return;
    await api.delete(`/admin/users/${id}`);
    toast.success('User deleted');
    queryClient.invalidateQueries({ queryKey: ['admin-users'] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Users</h1>
      <div className="sv-card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left p-4">Name</th>
              <th className="text-left p-4">Email</th>
              <th className="text-left p-4">Role</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((u: { _id: string; name: string; email: string; role: string; isBlocked: boolean }) => (
              <tr key={u._id} className="border-b">
                <td className="p-4">{u.name}</td>
                <td className="p-4">{u.email}</td>
                <td className="p-4 capitalize"><Badge variant="info">{u.role}</Badge></td>
                <td className="p-4">{u.isBlocked ? <Badge variant="danger">Blocked</Badge> : <Badge variant="success">Active</Badge>}</td>
                <td className="p-4 space-x-2">
                  <button onClick={() => toggleBlock(u._id, u.isBlocked)} className="text-primary hover:underline text-xs">
                    {u.isBlocked ? 'Unblock' : 'Block'}
                  </button>
                  <button onClick={() => deleteUser(u._id)} className="text-red-500 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
