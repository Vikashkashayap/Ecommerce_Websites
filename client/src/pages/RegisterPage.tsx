import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { register } from '../redux/slices/authSlice';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Container from '../components/ui/Container';

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [role, setRole] = useState<'customer' | 'vendor'>('customer');
  const [form, setForm] = useState({ name: '', email: '', password: '', storeName: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await dispatch(register({ ...form, role })).unwrap();
      toast.success('Account created!');
      navigate(role === 'vendor' ? '/vendor' : '/');
    } catch {
      toast.error('Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet><title>Register - ShopVerse</title></Helmet>
      <div className="sv-page min-h-[70vh] flex items-center">
        <Container className="w-full">
          <div className="w-full max-w-md mx-auto">
            <div className="text-center mb-8">
              <h1 className="sv-page-title">Create Account</h1>
              <p className="sv-page-subtitle">Join ShopVerse today</p>
            </div>
            <form onSubmit={handleSubmit} className="sv-card sv-form-stack">
              <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                <button type="button" onClick={() => setRole('customer')} className={`flex-1 h-10 rounded-lg text-sm font-medium transition-colors ${role === 'customer' ? 'bg-white shadow-sm' : ''}`}>Customer</button>
                <button type="button" onClick={() => setRole('vendor')} className={`flex-1 h-10 rounded-lg text-sm font-medium transition-colors ${role === 'vendor' ? 'bg-white shadow-sm' : ''}`}>Vendor</button>
              </div>
              <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              {role === 'vendor' && (
                <Input label="Store Name" value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} required />
              )}
              <Button type="submit" isLoading={isLoading} className="w-full" size="lg">Create Account</Button>
              <p className="text-center text-sm text-gray-500">
                Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Login</Link>
              </p>
            </form>
          </div>
        </Container>
      </div>
    </>
  );
}
