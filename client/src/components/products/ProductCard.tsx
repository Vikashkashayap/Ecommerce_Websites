import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi';
import type { Product } from '../../types';
import { formatPrice, calculateDiscount } from '../../utils/format';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { addToCart } from '../../redux/slices/cartSlice';
import api from '../../services/api';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const discount = product.discountPercent || calculateDiscount(product.basePrice, product.comparePrice);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return toast.error('Please login to add to cart');
    await dispatch(addToCart({ productId: product._id }));
    toast.success('Added to cart');
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return toast.error('Please login');
    await api.post('/wishlist/toggle', { productId: product._id });
    toast.success('Wishlist updated');
  };

  return (
    <article className="group flex flex-col h-full sv-card overflow-hidden p-0 hover:shadow-[var(--shadow-card-hover)] transition-all duration-300 hover:-translate-y-1">
      <Link to={`/products/${product.slug}`} className="block relative aspect-square overflow-hidden bg-gray-50">
        <img
          src={product.images[0] || '/placeholder.png'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-sm">
            -{discount}%
          </span>
        )}
        {product.isFlashSale && (
          <span className="absolute top-3 right-3 bg-orange-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-sm">
            ⚡ Flash
          </span>
        )}
        <button
          type="button"
          onClick={handleWishlist}
          className="absolute bottom-3 left-3 w-9 h-9 flex items-center justify-center bg-white/90 backdrop-blur rounded-full shadow-md opacity-0 group-hover:opacity-100 hover:bg-primary hover:text-white transition-all"
          aria-label="Wishlist"
        >
          <FiHeart size={15} />
        </button>
      </Link>

      <div className="flex flex-col flex-1 p-4 md:p-5 gap-3">
        <Link to={`/products/${product.slug}`} className="flex-1">
          <h3 className="font-semibold text-sm md:text-[15px] text-gray-900 line-clamp-2 group-hover:text-primary transition-colors leading-snug min-h-[2.5rem]">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1.5">
          <div className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <FiStar
                key={i}
                size={12}
                className={i < Math.round(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500">({product.numReviews})</span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-primary">{formatPrice(product.basePrice)}</span>
          {product.comparePrice && product.comparePrice > product.basePrice && (
            <span className="text-sm text-gray-400 line-through">{formatPrice(product.comparePrice)}</span>
          )}
        </div>

        <div className="flex gap-2 mt-auto pt-1">
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 flex items-center justify-center gap-1.5 h-11 bg-primary text-white text-xs md:text-sm font-semibold rounded-xl hover:bg-primary-dark active:scale-[0.98] transition-all"
          >
            <FiShoppingCart size={15} />
            Add to Cart
          </button>
          <Link
            to={`/products/${product.slug}`}
            className="h-11 px-4 flex items-center border border-gray-200 text-gray-600 text-xs md:text-sm font-medium rounded-xl hover:border-primary hover:text-primary transition-colors"
          >
            View
          </Link>
        </div>
      </div>
    </article>
  );
}
