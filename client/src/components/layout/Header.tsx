import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  FiSearch, FiShoppingCart, FiHeart, FiUser, FiMenu, FiX, FiChevronDown,
} from 'react-icons/fi';
import { useAppSelector } from '../../hooks/useAppDispatch';
import api from '../../services/api';
import Container from '../ui/Container';
import type { Category } from '../../types';

const mainNavLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About us' },
  { to: '/contact', label: 'Contact Us' },
];

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);
  const { itemCount } = useAppSelector((s) => s.cart);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const categoriesRef = useRef<HTMLDivElement>(null);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/categories')).data.data as Category[],
  });

  const dashboardLink = user?.role === 'admin' || user?.role === 'vendor' ? '/vendor' : '/dashboard';

  const isActive = (to: string, end?: boolean) => {
    if (end) return location.pathname === '/';
    return location.pathname === to;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
  };

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (categoriesRef.current && !categoriesRef.current.contains(e.target as Node)) {
        setCategoriesOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setCategoriesOpen(false);
  }, [location.pathname]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 shadow-md">
      {/* Top bar — logo, search, actions */}
      <div className="bg-white border-b border-gray-100">
        <Container>
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4 md:gap-6 h-16 md:h-[72px]">
            <Link to="/" className="text-xl md:text-2xl font-extrabold text-primary shrink-0 tracking-tight leading-none">
              Shop<span className="text-accent">Verse</span>
            </Link>

            <form onSubmit={handleSearch} className="hidden md:block w-full max-w-2xl mx-auto">
              <div className="relative w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="sv-input rounded-full pl-5 pr-12 bg-gray-50 focus:bg-white w-full"
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-primary text-white rounded-full hover:bg-primary-dark transition-colors"
                  aria-label="Search"
                >
                  <FiSearch size={16} />
                </button>
              </div>
            </form>

            <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0">
              {isAuthenticated ? (
                <Link
                  to={dashboardLink}
                  className="hidden sm:flex items-center gap-2 h-10 px-4 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <FiUser size={18} />
                  <span className="max-w-[80px] truncate">{user?.name?.split(' ')[0]}</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:inline-flex h-10 items-center px-4 text-sm font-semibold text-primary hover:bg-teal-50 rounded-full transition-colors"
                >
                  Login
                </Link>
              )}
              <Link
                to="/wishlist"
                className="w-10 h-10 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-50 hover:text-primary transition-colors"
                aria-label="Wishlist"
              >
                <FiHeart size={20} />
              </Link>
              <Link
                to="/cart"
                className="relative w-10 h-10 flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-50 hover:text-primary transition-colors"
                aria-label="Cart"
              >
                <FiShoppingCart size={20} />
                {itemCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-primary text-white text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                    {itemCount}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-50"
                aria-label="Menu"
              >
                {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
              </button>
            </div>
          </div>
        </Container>
      </div>

      {/* Main nav — dark green bar */}
      <div className="bg-[#0a4d3c] hidden lg:block">
        <Container>
          <div className="flex items-center h-14 gap-10">
            <div ref={categoriesRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setCategoriesOpen(!categoriesOpen)}
                className="inline-flex items-center gap-3 h-10 px-6 bg-[#f5f0e6] text-gray-900 font-bold text-sm rounded-full hover:bg-[#ebe4d6] transition-colors whitespace-nowrap"
              >
                <FiMenu size={18} />
                Browse Categories
                <FiChevronDown size={16} className={`transition-transform ${categoriesOpen ? 'rotate-180' : ''}`} />
              </button>

              {categoriesOpen && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-[60] max-h-80 overflow-y-auto">
                  <Link
                    to="/products"
                    onClick={() => setCategoriesOpen(false)}
                    className="block px-4 py-2.5 text-sm font-semibold text-primary hover:bg-teal-50"
                  >
                    All Products
                  </Link>
                  {categories?.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/products?category=${cat._id}`}
                      onClick={() => setCategoriesOpen(false)}
                      className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <nav className="flex items-center gap-10">
              {mainNavLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm font-bold whitespace-nowrap transition-colors ${
                    isActive(link.to, link.end)
                      ? 'text-white underline underline-offset-[6px] decoration-2'
                      : 'text-white/90 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </Container>
      </div>

      {/* Mobile nav drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0a4d3c] border-t border-white/10 shadow-lg">
          <Container>
            <div className="py-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setCategoriesOpen(!categoriesOpen)}
                className="flex items-center justify-between h-11 px-5 bg-[#f5f0e6] text-gray-900 font-bold text-sm rounded-full"
              >
                <span className="flex items-center gap-2">
                  <FiMenu size={18} />
                  Browse Categories
                </span>
                <FiChevronDown size={16} className={`transition-transform ${categoriesOpen ? 'rotate-180' : ''}`} />
              </button>
              {categoriesOpen && (
                <div className="bg-white/10 rounded-xl p-2 flex flex-col gap-0.5">
                  <Link to="/products" className="px-4 py-2.5 text-sm font-medium text-white rounded-lg hover:bg-white/10">
                    All Products
                  </Link>
                  {categories?.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/products?category=${cat._id}`}
                      className="px-4 py-2.5 text-sm text-white/90 rounded-lg hover:bg-white/10"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
              {mainNavLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`h-11 flex items-center px-4 text-sm font-bold rounded-lg ${
                    isActive(link.to, link.end) ? 'text-white bg-white/15' : 'text-white/90 hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <form onSubmit={handleSearch} className="pt-1 md:hidden">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="sv-input w-full"
                />
              </form>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
