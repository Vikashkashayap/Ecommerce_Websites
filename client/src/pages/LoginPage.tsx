import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { login } from '../redux/slices/authSlice';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Container from '../components/ui/Container';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await dispatch(login(form)).unwrap();
      toast.success('Welcome back!');
      const role = result.user.role;
      if (role === 'vendor') navigate('/vendor');
      else if (role === 'admin') navigate('/');
      else navigate(from);
    } catch {
      toast.error('Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet><title>Login - ShopVerse</title></Helmet>
      <div className="sv-page min-h-[70vh] flex items-center">
        <Container className="w-full">
          <div className="w-full max-w-md mx-auto">
            <div className="text-center mb-8">
              <h1 className="sv-page-title">Welcome back</h1>
              <p className="sv-page-subtitle">Sign in to your account</p>
            </div>
            <form onSubmit={handleSubmit} className="sv-card sv-form-stack">
              <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              <Button type="submit" isLoading={isLoading} className="w-full" size="lg">Sign In</Button>
              <p className="text-center text-sm text-gray-500">
                Don't have an account? <Link to="/register" className="text-primary font-medium hover:underline">Register</Link>
              </p>
            </form>
          </div>
        </Container>
      </div>
    </>
  );
}
