import { useRef, useState } from 'react';
import { FiImage, FiTrash2, FiEdit2, FiEye, FiEyeOff, FiUploadCloud } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { uploadImageFile } from '../../utils/uploadImage';
import type { Banner } from '../../types';

export interface BannerFormData {
  title: string;
  subtitle: string;
  image: string;
  link: string;
  buttonText: string;
  isActive: boolean;
}

const emptyForm: BannerFormData = {
  title: '',
  subtitle: '',
  image: '',
  link: '/products',
  buttonText: 'Shop Now',
  isActive: true,
};

interface HeroBannerManagerProps {
  banners: Banner[];
  onCreate: (data: BannerFormData) => Promise<void>;
  onUpdate: (id: string, data: Partial<BannerFormData>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  title?: string;
  description?: string;
}

export default function HeroBannerManager({
  banners,
  onCreate,
  onUpdate,
  onDelete,
  title = 'Hero Slider Banners',
  description = 'Upload images that appear on the homepage hero slider.',
}: HeroBannerManagerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<BannerFormData>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    setUploading(true);
    try {
      const url = await uploadImageFile(file, 'banners');
      setForm((f) => ({ ...f, image: url }));
      toast.success('Image uploaded');
    } catch {
      toast.error('Upload failed. Try an image URL instead.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Title is required');
    if (!form.image) return toast.error('Please upload or paste an image');
    setSaving(true);
    try {
      if (editingId) {
        await onUpdate(editingId, form);
        toast.success('Banner updated');
      } else {
        await onCreate(form);
        toast.success('Banner added to hero slider');
      }
      setForm(emptyForm);
      setEditingId(null);
    } catch {
      toast.error('Failed to save banner');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (banner: Banner) => {
    setEditingId(banner._id);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle || '',
      image: banner.image,
      link: banner.link || '/products',
      buttonText: banner.buttonText || 'Shop Now',
      isActive: banner.isActive ?? true,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  return (
    <div className="sv-dashboard-page">
      <div className="sv-dashboard-welcome pb-2">
        <p className="text-sm font-medium text-primary mb-2">Content Management</p>
        <h1 className="sv-dashboard-welcome-title">{title}</h1>
        <p className="sv-dashboard-welcome-subtitle">{description}</p>
      </div>

      <form onSubmit={handleSubmit} className="sv-card !p-0 overflow-hidden">
        <div className="px-6 py-5 md:px-8 md:py-6 border-b border-gray-100 bg-gray-50/80">
          <h2 className="font-semibold text-lg text-gray-900">
            {editingId ? 'Edit Slide' : 'Add New Slide'}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Recommended size: 1400×600px or wider landscape image
          </p>
        </div>

        <div className="p-6 md:p-8 flex flex-col gap-8">
          <div className="grid sm:grid-cols-2 gap-6">
            <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Summer Sale" required />
            <Input label="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="e.g. Up to 50% off" />
            <Input label="Button Text" value={form.buttonText} onChange={(e) => setForm({ ...form, buttonText: e.target.value })} />
            <Input label="Link" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="/products" />
          </div>

          <div>
            <label className="sv-label">Hero Image</label>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-full mt-1 mb-4 flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 hover:border-primary/40 hover:bg-primary/5 transition-colors py-10 px-6 disabled:opacity-60"
            >
              {form.image ? (
                <div className="w-full max-w-2xl aspect-[21/9] rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                  <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                </div>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <FiUploadCloud size={28} />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-gray-800">Click to upload hero image</p>
                    <p className="text-sm text-gray-500 mt-1">PNG, JPG or WEBP</p>
                  </div>
                </>
              )}
              {uploading && <p className="text-sm text-primary font-medium">Uploading...</p>}
            </button>

            <p className="text-xs text-gray-500 mb-2">Or paste image URL</p>
            <input
              type="url"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://example.com/banner.jpg"
              className="sv-input"
              required
            />
          </div>

          <div className="flex items-center justify-between flex-wrap gap-4 pt-6 border-t border-gray-100">
            <label className="flex items-center gap-3 text-sm font-medium text-gray-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              Show on homepage slider
            </label>

            <div className="flex flex-wrap gap-3">
              {editingId && (
                <Button type="button" variant="ghost" onClick={cancelEdit}>
                  Cancel
                </Button>
              )}
              <Button type="submit" isLoading={saving}>
                <FiImage size={16} />
                {editingId ? 'Update Slide' : 'Add to Slider'}
              </Button>
            </div>
          </div>
        </div>
      </form>

      <div className="sv-card">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-lg text-gray-900">Your Slides</h2>
            <p className="text-sm text-gray-500 mt-1">{banners.length} slide{banners.length !== 1 ? 's' : ''} in library</p>
          </div>
        </div>

        {banners.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-xl bg-gray-50 border border-dashed border-gray-200">
            <FiImage size={36} className="mx-auto text-gray-300 mb-3" />
            <p className="font-medium text-gray-700">No slides yet</p>
            <p className="text-sm text-gray-500 mt-1">Upload your first hero image using the form above</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {banners.map((banner) => (
              <article
                key={banner._id}
                className="flex flex-col rounded-xl border border-gray-200 overflow-hidden bg-white hover:shadow-md transition-shadow"
              >
                <div className="relative aspect-[16/9] bg-gray-100">
                  <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
                  <span
                    className={`absolute top-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm ${
                      banner.isActive ? 'bg-green-500 text-white' : 'bg-gray-600 text-white'
                    }`}
                  >
                    {banner.isActive ? 'Live' : 'Hidden'}
                  </span>
                </div>
                <div className="flex flex-col flex-1 p-5">
                  <h3 className="font-semibold text-gray-900 truncate">{banner.title}</h3>
                  {banner.subtitle ? (
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{banner.subtitle}</p>
                  ) : (
                    <p className="text-sm text-gray-400 mt-1 italic">No subtitle</p>
                  )}
                  <div className="flex gap-2 pt-4 border-t border-gray-100 mt-auto">
                    <button
                      type="button"
                      onClick={() => startEdit(banner)}
                      className="flex-1 h-10 flex items-center justify-center gap-1.5 text-sm font-semibold rounded-xl border border-gray-200 hover:border-primary hover:text-primary transition-colors"
                    >
                      <FiEdit2 size={15} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdate(banner._id, { isActive: !banner.isActive })}
                      className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600"
                      title={banner.isActive ? 'Hide slide' : 'Show slide'}
                    >
                      {banner.isActive ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(banner._id)}
                      className="w-10 h-10 flex items-center justify-center rounded-xl border border-red-200 text-red-500 hover:bg-red-50"
                      title="Delete slide"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
