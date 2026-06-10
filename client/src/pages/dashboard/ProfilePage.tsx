import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAppSelector } from '../../hooks/useAppDispatch';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function ProfilePage() {
  const { user } = useAppSelector((s) => s.auth);
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.put('/auth/profile', profile);
    toast.success('Profile updated');
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.put('/auth/change-password', passwords);
    toast.success('Password changed');
    setPasswords({ currentPassword: '', newPassword: '' });
  };

  return (
    <div className="sv-dashboard-page max-w-lg">
      <div className="sv-dashboard-header">
        <h1>Profile Settings</h1>
      </div>

      <form onSubmit={updateProfile} className="sv-card sv-form-stack">
        <h2 className="font-semibold text-lg">Personal Information</h2>
        <Input label="Name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
        <Input label="Email" value={user?.email || ''} disabled />
        <Input label="Phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
        <Button type="submit">Save Changes</Button>
      </form>

      <form onSubmit={changePassword} className="sv-card sv-form-stack">
        <h2 className="font-semibold text-lg">Change Password</h2>
        <Input label="Current Password" type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
        <Input label="New Password" type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
        <Button type="submit">Update Password</Button>
      </form>
    </div>
  );
}
