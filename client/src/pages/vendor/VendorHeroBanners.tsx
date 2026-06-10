import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import HeroBannerManager, { type BannerFormData } from '../../components/cms/HeroBannerManager';
import type { Banner } from '../../types';
import Spinner from '../../components/ui/Spinner';

export default function VendorHeroBanners() {
  const queryClient = useQueryClient();

  const { data: banners, isLoading } = useQuery({
    queryKey: ['vendor-banners'],
    queryFn: async () => (await api.get('/vendor/banners')).data.data as Banner[],
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['vendor-banners'] });
    queryClient.invalidateQueries({ queryKey: ['banners', 'hero'] });
  };

  const onCreate = async (data: BannerFormData) => {
    await api.post('/vendor/banners', data);
    refresh();
  };

  const onUpdate = async (id: string, data: Record<string, unknown>) => {
    await api.put(`/vendor/banners/${id}`, data);
    refresh();
  };

  const onDelete = async (id: string) => {
    if (!confirm('Delete this slide from the homepage slider?')) return;
    await api.delete(`/vendor/banners/${id}`);
    toast.success('Slide removed');
    refresh();
  };

  if (isLoading) return <Spinner />;

  return (
    <HeroBannerManager
      banners={banners || []}
      onCreate={onCreate}
      onUpdate={onUpdate}
      onDelete={onDelete}
      title="Homepage Hero Slider"
      description="Upload banner images for the homepage slider. Active slides appear for all visitors."
    />
  );
}
