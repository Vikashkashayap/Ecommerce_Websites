export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: 'customer' | 'admin' | 'vendor';
  avatar?: string;
  phone?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  images: string[];
  category: Category | string;
  brand?: Brand | string;
  vendor?: Vendor | string;
  basePrice: number;
  comparePrice?: number;
  variants: ProductVariant[];
  stock: number;
  rating: number;
  numReviews: number;
  isFeatured?: boolean;
  isPopular?: boolean;
  isTopRated?: boolean;
  isNewArrival?: boolean;
  isDealOfDay?: boolean;
  isFlashSale?: boolean;
  flashSaleEndsAt?: string;
  discountPercent?: number;
  seoTitle?: string;
  seoDescription?: string;
}

export interface ProductVariant {
  _id: string;
  name: string;
  sku: string;
  price: number;
  comparePrice?: number;
  stock: number;
  attributes: Record<string, string>;
  images: string[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  parent?: string;
  children?: Category[];
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
}

export interface Vendor {
  _id: string;
  storeName: string;
  storeSlug: string;
  logo?: string;
  rating: number;
}

export interface CartItem {
  _id: string;
  product: Product;
  variantId?: string;
  quantity: number;
  price: number;
}

export interface Cart {
  _id: string;
  items: CartItem[];
  couponCode?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: Address;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: string;
  orderStatus: 'processing' | 'shipped' | 'delivered' | 'cancelled';
  statusHistory: { status: string; date: string; note?: string }[];
  itemsPrice: number;
  taxPrice: number;
  shippingPrice: number;
  discountAmount: number;
  totalPrice: number;
  trackingNumber?: string;
  createdAt: string;
}

export interface OrderItem {
  product: Product | string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Address {
  _id?: string;
  label?: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface Review {
  _id: string;
  user: User;
  product: Product | string;
  rating: number;
  title?: string;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export interface Banner {
  _id: string;
  title: string;
  subtitle?: string;
  image: string;
  mobileImage?: string;
  link?: string;
  buttonText?: string;
  position?: 'hero' | 'promo' | 'sidebar';
  order?: number;
  isActive?: boolean;
  vendor?: string;
}

export interface Coupon {
  _id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: Pagination;
}
