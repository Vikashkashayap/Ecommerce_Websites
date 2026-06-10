import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import HomePage from '../pages/HomePage';
import ProductsPage from '../pages/ProductsPage';
import ProductDetailPage from '../pages/ProductDetailPage';
import CartPage from '../pages/CartPage';
import CheckoutPage from '../pages/CheckoutPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import FAQPage from '../pages/FAQPage';
import AboutPage from '../pages/AboutPage';
import ContactPage from '../pages/ContactPage';
import CustomerDashboard from '../pages/dashboard/CustomerDashboard';
import MyOrders from '../pages/dashboard/MyOrders';
import WishlistPage from '../pages/dashboard/WishlistPage';
import AddressesPage from '../pages/dashboard/AddressesPage';
import ProfilePage from '../pages/dashboard/ProfilePage';
import ReviewsPage from '../pages/dashboard/ReviewsPage';
import AdminCategories from '../pages/admin/AdminCategories';
import AdminBrands from '../pages/admin/AdminBrands';
import AdminReviews from '../pages/admin/AdminReviews';
import VendorDashboard from '../pages/vendor/VendorDashboard';
import VendorProducts from '../pages/vendor/VendorProducts';
import VendorOrders from '../pages/vendor/VendorOrders';
import VendorWallet from '../pages/vendor/VendorWallet';
import VendorCustomers from '../pages/vendor/VendorCustomers';
import VendorCoupons from '../pages/vendor/VendorCoupons';
import VendorCMS from '../pages/vendor/VendorCMS';
import {
  FiHome, FiPackage, FiShoppingBag, FiUsers, FiGrid, FiTag, FiPercent,
  FiSettings, FiStar, FiDollarSign, FiBox,
} from 'react-icons/fi';

const customerNav = [
  { to: '/dashboard', label: 'Overview', icon: <FiHome size={18} /> },
  { to: '/dashboard/orders', label: 'My Orders', icon: <FiShoppingBag size={18} /> },
  { to: '/dashboard/wishlist', label: 'Wishlist', icon: <FiStar size={18} /> },
  { to: '/dashboard/addresses', label: 'Addresses', icon: <FiGrid size={18} /> },
  { to: '/dashboard/reviews', label: 'Reviews', icon: <FiStar size={18} /> },
  { to: '/dashboard/profile', label: 'Profile', icon: <FiUsers size={18} /> },
];

const vendorNav = [
  { to: '/vendor', label: 'Dashboard', icon: <FiHome size={18} />, end: true },
  { to: '/vendor/orders', label: 'Orders', icon: <FiShoppingBag size={18} /> },
  { to: '/vendor/customers', label: 'Customers', icon: <FiUsers size={18} /> },
  { to: '/vendor/cms', label: 'CMS & Banners', icon: <FiSettings size={18} /> },
  { to: '/vendor/reviews', label: 'Review & Ratings', icon: <FiStar size={18} /> },
];

const vendorNavGroups = [
  {
    label: 'eCommerce',
    icon: <FiPackage size={18} />,
    children: [
      { to: '/vendor/products', label: 'Products', icon: <FiBox size={18} /> },
      { to: '/vendor/categories', label: 'Product Categories', icon: <FiGrid size={18} /> },
      { to: '/vendor/brands', label: 'Brands', icon: <FiTag size={18} /> },
      { to: '/vendor/coupons', label: 'Coupons & Offers', icon: <FiPercent size={18} /> },
      { to: '/vendor/wallet', label: 'Wallet', icon: <FiDollarSign size={18} /> },
    ],
  },
];

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:slug" element={<ProductDetailPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="faq" element={<FAQPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
      </Route>

      <Route path="/dashboard" element={<ProtectedRoute roles={['customer']}><DashboardLayout title="My Account" navItems={customerNav} /></ProtectedRoute>}>
        <Route index element={<CustomerDashboard />} />
        <Route path="orders" element={<MyOrders />} />
        <Route path="wishlist" element={<WishlistPage />} />
        <Route path="addresses" element={<AddressesPage />} />
        <Route path="reviews" element={<ReviewsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      <Route path="/vendor" element={<ProtectedRoute roles={['vendor']}><DashboardLayout title="Vendor Panel" roleLabel="Vendor" theme="commerce" navItems={vendorNav} navGroups={vendorNavGroups} /></ProtectedRoute>}>
        <Route index element={<VendorDashboard />} />
        <Route path="products" element={<VendorProducts />} />
        <Route path="orders" element={<VendorOrders />} />
        <Route path="customers" element={<VendorCustomers />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="brands" element={<AdminBrands />} />
        <Route path="coupons" element={<VendorCoupons />} />
        <Route path="cms" element={<VendorCMS />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="wallet" element={<VendorWallet />} />
        <Route path="banners" element={<VendorCMS />} />
      </Route>
    </Routes>
  );
}
