import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { formatPrice } from '../../utils/format';
import Spinner from '../../components/ui/Spinner';

export default function VendorProducts() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', basePrice: '', stock: '', sku: '', category: '', images: '' });

  const { data: dashboard } = useQuery({
    queryKey: ['vendor-dashboard'],
    queryFn: async () => (await api.get('/vendor/dashboard')).data.data,
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ['vendor-products'],
    queryFn: async () => (await api.get('/products', { params: { vendor: dashboard?.vendor?._id, limit: 50 } })).data.data,
    enabled: !!dashboard?.vendor?._id,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/categories')).data.data,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/products', {
      ...form,
      basePrice: Number(form.basePrice),
      stock: Number(form.stock),
      images: form.images ? form.images.split(',').map((s) => s.trim()) : [],
    });
    toast.success('Product added');
    setShowForm(false);
    queryClient.invalidateQueries({ queryKey: ['vendor-products'] });
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/products/${id}`);
    toast.success('Product deleted');
    queryClient.invalidateQueries({ queryKey: ['vendor-products'] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Products</h1>
        <Button onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : 'Add Product'}</Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="sv-card mb-6 grid sm:grid-cols-2 sv-grid-sm">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
          <Input label="Price" type="number" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} required />
          <Input label="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full sv-select" required>
              <option value="">Select</option>
              {categories?.map((c: { _id: string; name: string }) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <Input label="Image URLs" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2" required />
          <Button type="submit" className="sm:col-span-2">Add Product</Button>
        </form>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products?.map((p: { _id: string; name: string; images: string[]; basePrice: number; stock: number }) => (
          <div key={p._id} className="sv-card p-0 overflow-hidden">
            <img src={p.images[0]} alt={p.name} className="w-full h-40 object-cover" />
            <div className="p-4">
              <p className="font-medium">{p.name}</p>
              <p className="text-primary font-bold">{formatPrice(p.basePrice)}</p>
              <p className="text-sm text-gray-500">Stock: {p.stock}</p>
              <button onClick={() => handleDelete(p._id)} className="text-red-500 text-sm mt-2 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
