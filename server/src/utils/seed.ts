import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { User } from '../models/User';
import { Admin } from '../models/Admin';
import { Vendor } from '../models/Vendor';
import { Wallet } from '../models/Wallet';
import { Category } from '../models/Category';
import { Brand } from '../models/Brand';
import { Product } from '../models/Product';
import { Banner } from '../models/Banner';
import { CMS } from '../models/CMS';
import { Coupon } from '../models/Coupon';

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Admin.deleteMany({}),
    Vendor.deleteMany({}),
    Wallet.deleteMany({}),
    Category.deleteMany({}),
    Brand.deleteMany({}),
    Product.deleteMany({}),
    Banner.deleteMany({}),
    CMS.deleteMany({}),
    Coupon.deleteMany({}),
  ]);

  const adminUser = await User.create({
    name: 'Admin User',
    email: 'admin@shopverse.com',
    password: 'Admin@123',
    role: 'admin',
    isEmailVerified: true,
  });
  await Admin.create({ user: adminUser._id, permissions: ['all'] });

  const vendorUser = await User.create({
    name: 'Tech Store',
    email: 'vendor@shopverse.com',
    password: 'Vendor@123',
    role: 'vendor',
    isEmailVerified: true,
  });
  const vendor = await Vendor.create({
    user: vendorUser._id,
    storeName: 'Tech Store',
    storeSlug: 'tech-store',
    isApproved: true,
    description: 'Premium electronics and gadgets',
  });
  await Wallet.create({ vendor: vendor._id });

  await User.create({
    name: 'John Customer',
    email: 'customer@shopverse.com',
    password: 'Customer@123',
    role: 'customer',
    isEmailVerified: true,
  });

  const categories = await Category.insertMany([
    { name: 'Electronics', slug: 'electronics', order: 1 },
    { name: 'Fashion', slug: 'fashion', order: 2 },
    { name: 'Home & Living', slug: 'home-living', order: 3 },
    { name: 'Sports', slug: 'sports', order: 4 },
    { name: 'Beauty', slug: 'beauty', order: 5 },
    { name: 'Books', slug: 'books', order: 6 },
  ]);

  const brands = await Brand.insertMany([
    { name: 'Apple', slug: 'apple' },
    { name: 'Samsung', slug: 'samsung' },
    { name: 'Nike', slug: 'nike' },
    { name: 'Sony', slug: 'sony' },
  ]);

  const productImages = [
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500',
    'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=500',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=500',
  ];

  const products = [
    { name: 'Wireless Headphones Pro', basePrice: 4999, isFeatured: true, isPopular: true, rating: 4.8 },
    { name: 'Smart Watch Series X', basePrice: 12999, isTopRated: true, isNewArrival: true, rating: 4.9 },
    { name: 'Premium Sunglasses', basePrice: 2499, isDealOfDay: true, discountPercent: 30, rating: 4.5 },
    { name: 'Running Shoes Elite', basePrice: 5999, isFlashSale: true, flashSaleEndsAt: new Date(Date.now() + 86400000), rating: 4.7 },
    { name: 'Bluetooth Speaker', basePrice: 3499, isFeatured: true, rating: 4.6 },
    { name: 'Laptop Stand Aluminum', basePrice: 1999, isNewArrival: true, rating: 4.4 },
    { name: 'Fitness Tracker Band', basePrice: 2999, isPopular: true, rating: 4.3 },
    { name: 'Wireless Earbuds', basePrice: 3999, isTopRated: true, rating: 4.8 },
  ];

  await Product.insertMany(
    products.map((p, i) => ({
      ...p,
      slug: p.name.toLowerCase().replace(/\s+/g, '-') + '-' + i,
      description: `Premium quality ${p.name}. Built for performance and style.`,
      shortDescription: `High-quality ${p.name}`,
      images: [productImages[i % productImages.length]],
      category: categories[i % categories.length]._id,
      brand: brands[i % brands.length]._id,
      vendor: vendor._id,
      stock: 50,
      sku: `SKU-${1000 + i}`,
      comparePrice: p.basePrice * 1.3,
    }))
  );

  await Banner.insertMany([
    {
      title: 'Summer Collection 2024',
      subtitle: 'Up to 50% off on selected items',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200',
      buttonText: 'Shop Now',
      link: '/products',
      position: 'hero',
      order: 0,
    },
    {
      title: 'New Arrivals',
      subtitle: 'Discover the latest trends',
      image: 'https://images.unsplash.com/photo-1483985988351-763728e1935b?w=1200',
      buttonText: 'Explore',
      link: '/products?newArrival=true',
      position: 'hero',
      order: 1,
    },
    {
      title: 'Flash Sale',
      subtitle: 'Limited time offers',
      image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200',
      buttonText: 'Grab Deals',
      link: '/products?flashSale=true',
      position: 'hero',
      order: 2,
    },
  ]);

  await CMS.create({
    testimonials: [
      { name: 'Sarah Johnson', role: 'Verified Buyer', content: 'Amazing quality and fast delivery!', rating: 5, isActive: true },
      { name: 'Michael Chen', role: 'Verified Buyer', content: 'Best online shopping experience ever.', rating: 5, isActive: true },
      { name: 'Emily Davis', role: 'Verified Buyer', content: 'Great prices and excellent customer service.', rating: 4, isActive: true },
    ],
  });

  await Coupon.create({
    code: 'WELCOME10',
    description: '10% off on first order',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 500,
    maxDiscount: 500,
    usageLimit: 1000,
  });

  console.log('Database seeded successfully!');
  console.log('Admin: admin@shopverse.com / Admin@123');
  console.log('Vendor: vendor@shopverse.com / Vendor@123');
  console.log('Customer: customer@shopverse.com / Customer@123');

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
