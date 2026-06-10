import { useEffect } from 'react';
import AppRoutes from './routes/AppRoutes';
import { useAppDispatch, useAppSelector } from './hooks/useAppDispatch';
import { fetchMe } from './redux/slices/authSlice';
import { fetchCart } from './redux/slices/cartSlice';

export default function App() {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (localStorage.getItem('accessToken')) {
      dispatch(fetchMe());
    }
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isAuthenticated]);

  return <AppRoutes />;
}
