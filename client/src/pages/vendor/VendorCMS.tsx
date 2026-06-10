import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import HeroBannerManager, { type BannerFormData } from '../../components/cms/HeroBannerManager';
import type { Banner } from '../../types';

export default function VendorCMS() {
  const queryClient = useQueryClient();
  const { data: cms, isLoading } = useQuery({
    queryKey: ['cms'],
    queryFn: async () => (await api.get('/cms')).data.data,
  });

  const { data: banners, isLoading: loadingBanners } = useQuery({
    queryKey: ['vendor-banners'],
    queryFn: async () => (await api.get('/vendor/banners')).data.data as Banner[],
  });

  const [seo, setSeo] = useState({ siteTitle: '', siteDescription: '' });

  useEffect(() => {
    if (cms?.seo) setSeo({ siteTitle: cms.seo.siteTitle, siteDescription: cms.seo.siteDescription });
  }, [cms]);

  const refreshBanners = () => {
    queryClient.invalidateQueries({ queryKey: ['vendor-banners'] });
    queryClient.invalidateQueries({ queryKey: ['banners', 'hero'] });
  };

  const onCreate = async (data: BannerFormData) => {
    await api.post('/vendor/banners', data);
    refreshBanners();
  };

  const onUpdate = async (id: string, data: Record<string, unknown>) => {
    await api.put(`/vendor/banners/${id}`, data);
    refreshBanners();
  };

  const onDelete = async (id: string) => {
    if (!confirm('Delete this banner?')) return;
    await api.delete(`/vendor/banners/${id}`);
    toast.success('Banner deleted');
    refreshBanners();
  };

  const toggleSection = async (sectionId: string) => {
    const sections = cms.homepageSections.map((s: { id: string; isActive: boolean }) =>
      s.id === sectionId ? { ...s, isActive: !s.isActive } : s
    );
    await api.put('/cms/sections', { sections });
    toast.success('Section updated');
    queryClient.invalidateQueries({ queryKey: ['cms'] });
  };

  const saveSEO = async () => {
    await api.put('/cms', { seo: { ...cms.seo, ...seo } });
    toast.success('SEO settings saved');
  };

  if (isLoading || loadingBanners) return <Spinner />;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">CMS & Banners</h1>

      <div className="sv-card">
        <h2 className="font-semibold mb-4">Homepage Sections</h2>
        <div className="space-y-2">
          {cms?.homepageSections?.map((section: { id: string; title: string; isActive: boolean }) => (
            <div key={section.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium">{section.title}</span>
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className={`px-3 py-1 text-xs rounded-full ${section.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}
              >
                {section.isActive ? 'Active' : 'Inactive'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <HeroBannerManager
        banners={banners || []}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onDelete={onDelete}
        title="Hero Slider"
        description="Upload and manage homepage hero slides for your store."
      />

      <div className="sv-card">
        <h2 className="font-semibold mb-4">SEO Settings</h2>
        <div className="flex flex-col gap-4 max-w-lg">
          <Input label="Site Title" value={seo.siteTitle || cms?.seo?.siteTitle} onChange={(e) => setSeo({ ...seo, siteTitle: e.target.value })} />
          <Input label="Site Description" value={seo.siteDescription || cms?.seo?.siteDescription} onChange={(e) => setSeo({ ...seo, siteDescription: e.target.value })} />
          <Button onClick={saveSEO}>Save SEO</Button>
        </div>
      </div>
    </div>
  );
}
