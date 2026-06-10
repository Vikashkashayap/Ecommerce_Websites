import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import type { Address } from '../../types';

const emptyAddress = {
  label: 'Home', fullName: '', phone: '', addressLine1: '', addressLine2: '',
  city: '', state: '', postalCode: '', country: 'India', isDefault: false,
};

export default function AddressesPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyAddress);

  const { data: addresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => (await api.get('/addresses')).data.data as Address[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/addresses', form);
    toast.success('Address added');
    setShowForm(false);
    setForm(emptyAddress);
    queryClient.invalidateQueries({ queryKey: ['addresses'] });
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/addresses/${id}`);
    toast.success('Address deleted');
    queryClient.invalidateQueries({ queryKey: ['addresses'] });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Addresses</h1>
        <Button onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : 'Add Address'}</Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="sv-card mb-6 grid sm:grid-cols-2 sv-grid-sm">
          <Input label="Label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
          <Input label="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <Input label="Address Line 1" value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} className="sm:col-span-2" required />
          <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          <Input label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required />
          <Input label="Postal Code" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} required />
          <Button type="submit" className="sm:col-span-2">Save Address</Button>
        </form>
      )}

      <div className="grid sm:grid-cols-2 sv-grid-sm">
        {addresses?.map((addr) => (
          <div key={addr._id} className="sv-card">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded">{addr.label}</span>
              {addr.isDefault && <span className="text-xs text-green-600">Default</span>}
            </div>
            <p className="font-medium">{addr.fullName}</p>
            <p className="text-sm text-gray-500 mt-1">{addr.addressLine1}</p>
            <p className="text-sm text-gray-500">{addr.city}, {addr.state} - {addr.postalCode}</p>
            <p className="text-sm text-gray-500">{addr.phone}</p>
            <button onClick={() => handleDelete(addr._id!)} className="text-red-500 text-sm mt-3 hover:underline">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
