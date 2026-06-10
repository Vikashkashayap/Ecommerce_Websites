import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { updateCartItem, removeCartItem, applyCoupon } from '../redux/slices/cartSlice';
import { formatPrice } from '../utils/format';
import Button from '../components/ui/Button';
import Container from '../components/ui/Container';
import PageHeader from '../components/ui/PageHeader';

export default function CartPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { cart } = useAppSelector((s) => s.cart);
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const [couponCode, setCouponCode] = useState('');

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal > 999 ? 0 : subtotal > 0 ? 49 : 0;
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const total = subtotal + shipping + tax;

  const handleCoupon = async () => {
    if (!couponCode) return;
    try {
      await dispatch(applyCoupon(couponCode)).unwrap();
      toast.success('Coupon applied!');
    } catch {
      toast.error('Invalid coupon');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="sv-page">
        <Container>
          <div className="text-center py-12">
            <h2 className="sv-page-title">Your cart is empty</h2>
            <p className="sv-page-subtitle mb-8">Please login to view your cart</p>
            <Link to="/login"><Button>Login</Button></Link>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <>
      <Helmet><title>Cart - ShopVerse</title></Helmet>
      <div className="sv-page">
        <Container>
          <PageHeader title={`Shopping Cart (${items.length} items)`} />

          {items.length === 0 ? (
            <div className="text-center py-16">
              <p className="sv-body mb-6">Your cart is empty</p>
              <Link to="/products"><Button>Continue Shopping</Button></Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 sv-grid-section">
              <div className="lg:col-span-2 flex flex-col gap-4">
                {items.map((item) => (
                  <div key={item._id} className="flex gap-4 sv-card p-4 md:p-5">
                    <img src={item.product.images[0]} alt={item.product.name} className="w-24 h-24 object-cover rounded-xl shrink-0" />
                    <div className="flex-1 min-w-0">
                      <Link to={`/products/${item.product.slug}`} className="font-medium hover:text-primary">{item.product.name}</Link>
                      <p className="text-primary font-bold mt-2">{formatPrice(item.price)}</p>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center border rounded-xl h-10">
                          <button onClick={() => dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity - 1 }))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50"><FiMinus size={14} /></button>
                          <span className="px-3 text-sm font-medium">{item.quantity}</span>
                          <button onClick={() => dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity + 1 }))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50"><FiPlus size={14} /></button>
                        </div>
                        <button onClick={() => dispatch(removeCartItem(item._id))} className="text-red-500 hover:text-red-600 w-10 h-10 flex items-center justify-center"><FiTrash2 size={16} /></button>
                      </div>
                    </div>
                    <p className="font-bold shrink-0">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              <div className="sv-card h-fit sticky top-24">
                <h3 className="font-semibold text-lg mb-6">Order Summary</h3>
                <div className="flex flex-col gap-3 text-sm mb-6">
                  <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Tax (GST 18%)</span><span>{formatPrice(tax)}</span></div>
                  <div className="flex justify-between font-bold text-lg pt-3 border-t"><span>Total</span><span className="text-primary">{formatPrice(total)}</span></div>
                </div>

                <div className="flex gap-2 mb-6">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon code"
                    className="sv-input flex-1"
                  />
                  <Button variant="outline" size="md" onClick={handleCoupon}>Apply</Button>
                </div>

                <Button onClick={() => navigate('/checkout')} className="w-full" size="lg">
                  Proceed to Checkout
                </Button>
              </div>
            </div>
          )}
        </Container>
      </div>
    </>
  );
}
