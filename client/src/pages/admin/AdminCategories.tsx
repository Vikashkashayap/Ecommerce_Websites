import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';

export default function AdminCategories() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [parent, setParent] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/categories')).data.data,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/categories', { name, parent: parent || undefined });
    toast.success('Category created');
    setName('');
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/categories/${id}`);
    toast.success('Category deleted');
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Categories</h1>
      <form onSubmit={handleCreate} className="sv-card mb-6 flex flex-wrap gap-4 items-end">
        <Input label="Category Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <div>
          <label className="block text-sm font-medium mb-1">Parent Category</label>
          <select value={parent} onChange={(e) => setParent(e.target.value)} className="sv-select">
            <option value="">None (Top Level)</option>
            {categories?.map((c: { _id: string; name: string }) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <Button type="submit">Add Category</Button>
      </form>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories?.map((c: { _id: string; name: string; slug: string; parent?: string }) => (
          <div key={c._id} className="sv-card flex justify-between items-center">
            <div>
              <p className="font-medium">{c.name}</p>
              <p className="text-xs text-gray-500">{c.slug}</p>
            </div>
            <button onClick={() => handleDelete(c._id)} className="text-red-500 text-sm hover:underline">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
