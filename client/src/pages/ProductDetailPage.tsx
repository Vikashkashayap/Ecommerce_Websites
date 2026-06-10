import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FiStar, FiHeart, FiShoppingCart, FiMinus, FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { addToCart } from '../redux/slices/cartSlice';
import { formatPrice, calculateDiscount } from '../utils/format';
import ProductGrid from '../components/products/ProductGrid';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import Container from '../components/ui/Container';
import type { Product, Review } from '../types';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>();
  const [quantity, setQuantity] = useState(1);
  const [zoom, setZoom] = useState(false);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => (await api.get(`/products/slug/${slug}`)).data.data as Product,
  });

  const { data: reviews } = useQuery({
    queryKey: ['reviews', product?._id],
    queryFn: async () => (await api.get(`/reviews/product/${product!._id}`)).data.data as Review[],
    enabled: !!product?._id,
  });

  const { data: related } = useQuery({
    queryKey: ['related', product?._id],
    queryFn: async () => (await api.get(`/products/related/${product!._id}`)).data.data as Product[],
    enabled: !!product?._id,
  });

  if (isLoading) return <Spinner />;
  if (!product) return <p className="text-center py-20">Product not found</p>;

  const variant = selectedVariant ? product.variants.find((v) => v._id === selectedVariant) : null;
  const price = variant?.price ?? product.basePrice;
  const comparePrice = variant?.comparePrice ?? product.comparePrice;
  const discount = calculateDiscount(price, comparePrice);
  const images = variant?.images?.length ? variant.images : product.images;

  const handleAddToCart = async () => {
    if (!isAuthenticated) return toast.error('Please login');
    await dispatch(addToCart({ productId: product._id, variantId: selectedVariant, quantity }));
    toast.success('Added to cart');
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) return toast.error('Please login');
    await api.post('/wishlist/toggle', { productId: product._id });
    toast.success('Wishlist updated');
  };

  return (
    <>
      <Helmet>
        <title>{product.seoTitle || product.name} - ShopVerse</title>
        <meta name="description" content={product.seoDescription || product.shortDescription} />
      </Helmet>
      <div className="sv-page-below-header">
        <Container>
        <div className="grid lg:grid-cols-2 sv-grid-section">
          <div>
            <div
              className="aspect-square bg-gray-50 rounded-2xl overflow-hidden cursor-zoom-in relative"
              onClick={() => setZoom(!zoom)}
            >
              <motion.img
                src={images[selectedImage] || '/placeholder.png'}
                alt={product.name}
                className={`w-full h-full object-cover transition-transform duration-300 ${zoom ? 'scale-150' : ''}`}
              />
              {discount > 0 && (
                <span className="absolute top-4 left-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-lg">
                  -{discount}%
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 mt-4">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 ${selectedImage === i ? 'border-primary' : 'border-transparent'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FiStar key={i} size={16} className={i < Math.round(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                ))}
              </div>
              <span className="text-sm text-gray-500">{product.rating.toFixed(1)} ({product.numReviews} reviews)</span>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl font-bold text-primary">{formatPrice(price)}</span>
              {comparePrice && comparePrice > price && (
                <span className="text-lg text-gray-400 line-through">{formatPrice(comparePrice)}</span>
              )}
            </div>

            <p className="sv-body mb-8">{product.shortDescription || product.description}</p>

            {product.variants.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Variants</h3>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v._id}
                      onClick={() => setSelectedVariant(v._id)}
                      className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                        selectedVariant === v._id ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border rounded-lg">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-3 hover:bg-gray-50"><FiMinus size={16} /></button>
                <span className="px-4 font-medium">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="p-3 hover:bg-gray-50"><FiPlus size={16} /></button>
              </div>
              <span className="text-sm text-gray-500">{variant?.stock ?? product.stock} in stock</span>
            </div>

            <div className="flex gap-3">
              <Button onClick={handleAddToCart} size="lg" className="flex-1">
                <FiShoppingCart size={18} /> Add to Cart
              </Button>
              <Button onClick={handleWishlist} variant="outline" size="lg">
                <FiHeart size={18} />
              </Button>
            </div>

            <div className="mt-8 prose prose-sm max-w-none text-gray-600">
              <h3 className="text-lg font-semibold text-gray-900">Description</h3>
              <p>{product.description}</p>
            </div>
          </div>
        </div>

        {reviews && reviews.length > 0 && (
          <section className="mt-16 md:mt-20">
            <h2 className="sv-section-title mb-8">Customer Reviews</h2>
            <div className="flex flex-col gap-4">
              {reviews.map((review) => (
                <div key={review._id} className="sv-card">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">
                      {review.user.name[0]}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{review.user.name}</p>
                      <div className="flex gap-0.5">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <FiStar key={i} size={12} className="text-yellow-400 fill-yellow-400" />
                        ))}
                      </div>
                    </div>
                  </div>
                  {review.title && <p className="font-medium text-sm mb-1">{review.title}</p>}
                  <p className="text-gray-600 text-sm">{review.comment}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {related && related.length > 0 && (
          <div className="mt-16 md:mt-20">
            <ProductGrid products={related} title="Related Products" embedded />
          </div>
        )}
        </Container>
      </div>
    </>
  );
}
