import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAppSelector, useAppDispatch } from '../hooks/useAppDispatch';
import { clearCart } from '../redux/slices/cartSlice';
import { formatPrice } from '../utils/format';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Container from '../components/ui/Container';
import PageHeader from '../components/ui/PageHeader';
import type { Address } from '../types';

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { cart } = useAppSelector((s) => s.cart);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [address, setAddress] = useState({
    fullName: '', phone: '', addressLine1: '', addressLine2: '',
    city: '', state: '', postalCode: '', country: 'India',
  });

  const { data: addresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => (await api.get('/addresses')).data.data as Address[],
  });

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal > 999 ? 0 : 49;
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const total = subtotal + shipping + tax;

  const selectAddress = (addr: Address) => {
    setAddress({
      fullName: addr.fullName, phone: addr.phone, addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || '', city: addr.city, state: addr.state,
      postalCode: addr.postalCode, country: addr.country,
    });
  };

  const loadRazorpay = () => {
    return new Promise<boolean>((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async () => {
    if (!address.fullName || !address.phone || !address.addressLine1) {
      return toast.error('Please fill shipping address');
    }

    setIsProcessing(true);
    try {
      const orderItems = items.map((i) => ({
        product: i.product._id,
        variantId: i.variantId,
        quantity: i.quantity,
      }));

      const { data } = await api.post('/orders', {
        items: orderItems,
        shippingAddress: address,
        paymentMethod,
        couponCode: cart?.couponCode,
      });

      if (paymentMethod === 'razorpay' && data.data.razorpayOrderId) {
        const loaded = await loadRazorpay();
        if (!loaded) return toast.error('Razorpay failed to load');

        const options = {
          key: data.data.key,
          amount: data.data.amount,
          currency: 'INR',
          name: 'ShopVerse',
          description: `Order ${data.data.order.orderNumber}`,
          order_id: data.data.razorpayOrderId,
          handler: async (response: Record<string, string>) => {
            await api.post('/orders/verify-payment', {
              orderId: data.data.order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            dispatch(clearCart());
            toast.success('Payment successful!');
            navigate('/dashboard/orders');
          },
          theme: { color: '#0F766E' },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        dispatch(clearCart());
        toast.success('Order placed successfully!');
        navigate('/dashboard/orders');
      }
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Order failed';
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Helmet><title>Checkout - ShopVerse</title></Helmet>
      <div className="sv-page">
        <Container>
        <PageHeader title="Checkout" />
        <div className="grid lg:grid-cols-3 sv-grid-section">
          <div className="lg:col-span-2 flex flex-col gap-6">
            {addresses && addresses.length > 0 && (
              <div className="sv-card">
                <h3 className="font-semibold mb-4">Saved Addresses</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {addresses.map((addr) => (
                    <button
                      key={addr._id}
                      onClick={() => selectAddress(addr)}
                      className="text-left p-4 border rounded-lg hover:border-primary transition-colors"
                    >
                      <p className="font-medium text-sm">{addr.fullName}</p>
                      <p className="text-xs text-gray-500 mt-1">{addr.addressLine1}, {addr.city}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="sv-card sv-form-stack">
              <h3 className="font-semibold text-lg">Shipping Address</h3>
              <div className="grid sm:grid-cols-2 sv-grid-sm">
                <Input label="Full Name" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} required />
                <Input label="Phone" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} required />
                <Input label="Address Line 1" value={address.addressLine1} onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })} className="sm:col-span-2" required />
                <Input label="Address Line 2" value={address.addressLine2} onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })} className="sm:col-span-2" />
                <Input label="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required />
                <Input label="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} required />
                <Input label="Postal Code" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} required />
              </div>
            </div>

            <div className="sv-card">
              <h3 className="font-semibold text-lg mb-6">Payment Method</h3>
              <div className="flex flex-col gap-4">
                <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:border-primary transition-colors">
                  <input type="radio" name="payment" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} />
                  <div>
                    <p className="font-medium">Razorpay (UPI, Card, Net Banking)</p>
                    <p className="text-sm text-gray-500">Secure online payment</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:border-primary transition-colors">
                  <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                  <div>
                    <p className="font-medium">Cash on Delivery</p>
                    <p className="text-sm text-gray-500">Pay when you receive</p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="sv-card h-fit sticky top-24">
            <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
            {items.map((item) => (
              <div key={item._id} className="flex justify-between text-sm py-2 border-b">
                <span className="text-gray-600">{item.product.name} x{item.quantity}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="space-y-2 text-sm mt-4">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{formatPrice(tax)}</span></div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t"><span>Total</span><span className="text-primary">{formatPrice(total)}</span></div>
            </div>
            <Button onClick={handlePlaceOrder} isLoading={isProcessing} className="w-full mt-6" size="lg">
              Place Order
            </Button>
          </div>
        </div>
        </Container>
      </div>
    </>
  );
}
