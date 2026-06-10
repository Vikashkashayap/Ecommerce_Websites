import api from '../services/api';

export async function uploadImageFile(file: File, folder = 'banners'): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('folder', folder);

  const { data } = await api.post('/upload/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return data.data.url as string;
}
