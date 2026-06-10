import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import type { Cart } from '../../types';

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  itemCount: number;
}

const initialState: CartState = {
  cart: null,
  isLoading: false,
  itemCount: 0,
};

export const fetchCart = createAsyncThunk('cart/fetch', async () => {
  const { data } = await api.get('/cart');
  return data.data;
});

export const addToCart = createAsyncThunk(
  'cart/add',
  async (payload: { productId: string; variantId?: string; quantity?: number }) => {
    const { data } = await api.post('/cart/add', payload);
    return data.data;
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/update',
  async ({ itemId, quantity }: { itemId: string; quantity: number }) => {
    const { data } = await api.put(`/cart/item/${itemId}`, { quantity });
    return data.data;
  }
);

export const removeCartItem = createAsyncThunk('cart/remove', async (itemId: string) => {
  const { data } = await api.delete(`/cart/item/${itemId}`);
  return data.data;
});

export const applyCoupon = createAsyncThunk('cart/coupon', async (code: string) => {
  const { data } = await api.post('/cart/coupon', { code });
  return data.data;
});

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCart: (state) => {
      state.cart = null;
      state.itemCount = 0;
    },
  },
  extraReducers: (builder) => {
    const updateCart = (state: CartState, cart: Cart) => {
      state.cart = cart;
      state.itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
    };
    builder
      .addCase(fetchCart.fulfilled, (state, action) => updateCart(state, action.payload))
      .addCase(addToCart.fulfilled, (state, action) => updateCart(state, action.payload))
      .addCase(updateCartItem.fulfilled, (state, action) => updateCart(state, action.payload))
      .addCase(removeCartItem.fulfilled, (state, action) => updateCart(state, action.payload))
      .addCase(applyCoupon.fulfilled, (state, action) => {
        if (action.payload.cart) updateCart(state, action.payload.cart);
      });
  },
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
