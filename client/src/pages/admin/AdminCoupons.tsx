import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';

export default function AdminCoupons() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    code: '', discountType: 'percentage', discountValue: '', minOrderAmount: '0', usageLimit: '100',
  });

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: async () => (await api.get('/admin/coupons')).data.data,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/admin/coupons', {
      ...form,
      discountValue: Number(form.discountValue),
      minOrderAmount: Number(form.minOrderAmount),
      usageLimit: Number(form.usageLimit),
    });
    toast.success('Coupon created');
    queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/admin/coupons/${id}`);
    toast.success('Coupon deleted');
    queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Coupons</h1>
      <form onSubmit={handleCreate} className="sv-card mb-6 grid sm:grid-cols-3 sv-grid-cards">
        <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required />
        <div>
          <label className="block text-sm font-medium mb-1">Type</label>
          <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="w-full sv-select">
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed</option>
          </select>
        </div>
        <Input label="Value" type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} required />
        <Input label="Min Order" type="number" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} />
        <Input label="Usage Limit" type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
        <Button type="submit">Create Coupon</Button>
      </form>
      <div className="space-y-3">
        {coupons?.map((c: { _id: string; code: string; discountType: string; discountValue: number; usedCount: number; usageLimit: number; isActive: boolean }) => (
          <div key={c._id} className="sv-card flex justify-between items-center">
            <div>
              <p className="font-bold text-primary">{c.code}</p>
              <p className="text-sm text-gray-500">{c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`} off</p>
              <p className="text-xs text-gray-400">Used: {c.usedCount}/{c.usageLimit}</p>
            </div>
            <button onClick={() => handleDelete(c._id)} className="text-red-500 text-sm hover:underline">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
