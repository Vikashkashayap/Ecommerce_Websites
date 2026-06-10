import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import api from '../services/api';
import HeroSlider from '../components/home/HeroSlider';
import CategorySection from '../components/home/CategorySection';
import ProductGrid from '../components/products/ProductGrid';
import type { Product, Category, Banner } from '../types';

export default function HomePage() {
  const { data: banners, isLoading: loadingBanners } = useQuery({
    queryKey: ['banners', 'hero'],
    queryFn: async () => (await api.get('/cms/banners?position=hero')).data.data as Banner[],
    staleTime: 60_000,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/categories')).data.data as Category[],
  });

  const { data: cms } = useQuery({
    queryKey: ['cms'],
    queryFn: async () => (await api.get('/cms')).data.data,
  });

  const { data: allProducts, isLoading: loadingAll } = useQuery({
    queryKey: ['products', 'all-home'],
    queryFn: async () => (await api.get('/products', { params: { limit: '8' } })).data.data as Product[],
  });

  const useProducts = (key: string, params: Record<string, string>) =>
    useQuery({
      queryKey: ['products', key],
      queryFn: async () => (await api.get('/products', { params: { ...params, limit: '8' } })).data.data as Product[],
    });

  const { data: featured, isLoading: loadingFeatured } = useProducts('featured', { featured: 'true' });
  const { data: popular, isLoading: loadingPopular } = useProducts('popular', { popular: 'true' });
  const { data: topRated, isLoading: loadingTopRated } = useProducts('topRated', { topRated: 'true' });
  const { data: newArrivals, isLoading: loadingNew } = useProducts('newArrivals', { newArrival: 'true' });
  const { data: dealOfDay, isLoading: loadingDeal } = useProducts('dealOfDay', { dealOfDay: 'true' });
  const { data: flashSale, isLoading: loadingFlash } = useProducts('flashSale', { flashSale: 'true' });

  const taggedSections = [
    { products: featured, loading: loadingFeatured, title: 'Featured Products', subtitle: 'Handpicked for you', link: '/products?featured=true' },
    { products: popular, loading: loadingPopular, title: 'Popular Products', subtitle: 'Trending now', link: '/products?popular=true' },
    { products: topRated, loading: loadingTopRated, title: 'Top Rated', subtitle: 'Highest rated by customers', link: '/products?topRated=true' },
    { products: newArrivals, loading: loadingNew, title: 'New Arrivals', subtitle: 'Fresh additions to our collection', link: '/products?newArrival=true' },
    { products: dealOfDay, loading: loadingDeal, title: 'Deal of the Day', subtitle: 'Limited time offers', link: '/products?dealOfDay=true' },
    { products: flashSale, loading: loadingFlash, title: 'Flash Sale', subtitle: 'Grab them before they\'re gone', link: '/products?flashSale=true' },
  ];

  return (
    <>
      <Helmet>
        <title>ShopVerse - Premium E-Commerce</title>
        <meta name="description" content={cms?.seo?.siteDescription || 'Discover premium products at unbeatable prices'} />
      </Helmet>

      <HeroSlider banners={banners || []} isLoading={loadingBanners} />
      <CategorySection categories={categories || []} />

      <ProductGrid
        products={allProducts || []}
        isLoading={loadingAll}
        title="Shop Collection"
        subtitle="Explore our best-selling products"
        viewAllLink="/products"
      />

      {taggedSections.map((section) => (
        <ProductGrid
          key={section.title}
          products={section.products || []}
          isLoading={section.loading}
          title={section.title}
          subtitle={section.subtitle}
          viewAllLink={section.link}
          hideIfEmpty
        />
      ))}
    </>
  );
}
