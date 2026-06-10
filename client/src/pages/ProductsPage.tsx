import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { FiFilter, FiX } from 'react-icons/fi';
import { useState } from 'react';
import api from '../services/api';
import ProductGrid from '../components/products/ProductGrid';
import Container from '../components/ui/Container';
import type { Product, Category, Brand } from '../types';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilters, setMobileFilters] = useState(false);
  const page = searchParams.get('page') || '1';

  const filters = {
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    featured: searchParams.get('featured') || '',
    popular: searchParams.get('popular') || '',
    topRated: searchParams.get('topRated') || '',
    newArrival: searchParams.get('newArrival') || '',
    dealOfDay: searchParams.get('dealOfDay') || '',
    flashSale: searchParams.get('flashSale') || '',
    page,
    limit: '12',
  };

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      return (await api.get('/products', { params })).data;
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/categories')).data.data as Category[],
  });

  const { data: brands } = useQuery({
    queryKey: ['brands'],
    queryFn: async () => (await api.get('/brands')).data.data as Brand[],
  });

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  };

  const activeFilterCount = [
    filters.category, filters.brand, filters.minPrice, filters.maxPrice, filters.minRating,
    filters.featured, filters.popular, filters.topRated, filters.newArrival, filters.dealOfDay, filters.flashSale,
  ].filter(Boolean).length;

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between lg:block">
        <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
          <FiFilter size={18} className="text-[#0F766E]" />
          Filters
        </h3>
        {activeFilterCount > 0 && (
          <span className="text-xs font-semibold bg-[#0F766E]/10 text-[#0F766E] px-2 py-1 rounded-full">
            {activeFilterCount} active
          </span>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">Category</label>
        <select
          value={filters.category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="sv-select"
        >
          <option value="">All Categories</option>
          {categories?.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">Brand</label>
        <select
          value={filters.brand}
          onChange={(e) => updateFilter('brand', e.target.value)}
          className="sv-select"
        >
          <option value="">All Brands</option>
          {brands?.map((b) => (
            <option key={b._id} value={b._id}>{b.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">Price Range (₹)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
            className="sv-input"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
            className="sv-input"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700">Min Rating</label>
        <select
          value={filters.minRating}
          onChange={(e) => updateFilter('minRating', e.target.value)}
          className="sv-select"
        >
          <option value="">Any Rating</option>
          <option value="4">4+ Stars</option>
          <option value="3">3+ Stars</option>
        </select>
      </div>

      <button
        type="button"
        onClick={() => { setSearchParams({}); setMobileFilters(false); }}
        className="w-full py-3 text-sm font-semibold text-[#0F766E] border-2 border-[#0F766E]/30 rounded-xl hover:bg-[#0F766E] hover:text-white transition-colors"
      >
        Clear All Filters
      </button>
    </div>
  );

  return (
    <>
      <Helmet><title>Products - ShopVerse</title></Helmet>

      {/* Page banner */}
      <div className="bg-gradient-to-r from-primary to-accent py-12 md:py-16">
        <Container>
          <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">All Products</h1>
            <p className="text-white/80 mt-3 text-sm md:text-base leading-[1.7]">Discover our curated collection</p>
          </div>
        </Container>
      </div>

      <div className="sv-page">
        <Container>
        <div className="flex flex-col lg:flex-row sv-grid-section">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-72 shrink-0">
            <div className="sv-card sticky top-28">{filterPanel}</div>
          </aside>

          {/* Mobile filter toggle */}
          <button
            type="button"
            onClick={() => setMobileFilters(true)}
            className="lg:hidden flex items-center justify-center gap-2 py-3 px-4 sv-card font-semibold text-sm text-gray-700"
          >
            <FiFilter size={16} />
            Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </button>

          {/* Mobile filter drawer */}
          {mobileFilters && (
            <div className="lg:hidden fixed inset-0 z-50 flex">
              <div className="absolute inset-0 bg-black/40" onClick={() => setMobileFilters(false)} />
              <div className="relative ml-auto w-full max-w-sm bg-white h-full overflow-y-auto p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-lg">Filters</h3>
                  <button type="button" onClick={() => setMobileFilters(false)} className="p-2 hover:bg-gray-100 rounded-full">
                    <FiX size={20} />
                  </button>
                </div>
                {filterPanel}
              </div>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
              <p className="text-gray-500 text-sm">
                Showing <span className="font-semibold text-gray-900">{data?.pagination?.total || 0}</span> products
              </p>
              {filters.search && (
                <p className="text-sm text-gray-500">
                  Results for &ldquo;<span className="font-medium text-gray-800">{filters.search}</span>&rdquo;
                </p>
              )}
            </div>

            <ProductGrid products={(data?.data as Product[]) || []} isLoading={isLoading} embedded />

            {!isLoading && !(data?.data as Product[])?.length && (
              <div className="text-center py-20 sv-card">
                <p className="text-4xl mb-4">🔍</p>
                <p className="text-lg font-semibold text-gray-900 mb-2">No products found</p>
                <p className="text-gray-500 text-sm mb-6">Try adjusting your filters</p>
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="px-6 py-2.5 bg-[#0F766E] text-white rounded-xl font-medium hover:bg-[#0d6560] transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {data?.pagination && data.pagination.pages > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                {Array.from({ length: data.pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateFilter('page', String(p))}
                    className={`min-w-[40px] h-10 rounded-xl text-sm font-medium transition-colors ${
                      Number(page) === p
                        ? 'bg-[#0F766E] text-white shadow-sm'
                        : 'bg-white border border-gray-200 text-gray-600 hover:border-[#0F766E] hover:text-[#0F766E]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        </Container>
      </div>
    </>
  );
}
