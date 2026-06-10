import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';

export default function AdminBrands() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');

  const { data: brands, isLoading } = useQuery({
    queryKey: ['brands'],
    queryFn: async () => (await api.get('/brands')).data.data,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/brands', { name });
    toast.success('Brand created');
    setName('');
    queryClient.invalidateQueries({ queryKey: ['brands'] });
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/brands/${id}`);
    toast.success('Brand deleted');
    queryClient.invalidateQueries({ queryKey: ['brands'] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Brands</h1>
      <form onSubmit={handleCreate} className="sv-card mb-6 flex gap-4 items-end">
        <Input label="Brand Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Button type="submit">Add Brand</Button>
      </form>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 sv-grid-cards">
        {brands?.map((b: { _id: string; name: string; slug: string }) => (
          <div key={b._id} className="sv-card flex justify-between items-center">
            <p className="font-medium">{b.name}</p>
            <button onClick={() => handleDelete(b._id)} className="text-red-500 text-sm hover:underline">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
