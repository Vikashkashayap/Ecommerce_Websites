import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiArrowRight } from 'react-icons/fi';
import type { Banner } from '../../types';
import Container from '../ui/Container';
import Spinner from '../ui/Spinner';

interface HeroSliderProps {
  banners: Banner[];
  isLoading?: boolean;
}

export default function HeroSlider({ banners, isLoading }: HeroSliderProps) {
  const slides = banners.filter((b) => b.image);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    setCurrent(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => setCurrent((c) => (c + 1) % slides.length), 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (isLoading) {
    return (
      <section className="pb-0">
        <Container>
          <div className="relative w-full h-[320px] sm:h-[400px] md:h-[480px] lg:h-[520px] rounded-2xl bg-gray-100 flex items-center justify-center">
            <Spinner />
          </div>
        </Container>
      </section>
    );
  }

  if (!slides.length) {
    return (
      <section className="pb-0">
        <Container>
          <div className="relative w-full h-[280px] sm:h-[320px] rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-center px-6">
            <div>
              <h1 className="text-2xl md:text-4xl font-bold text-white mb-3">Welcome to ShopVerse</h1>
              <p className="text-white/80 mb-6">Discover premium products at great prices</p>
              <Link to="/products" className="inline-flex h-11 items-center px-6 bg-white text-gray-900 rounded-full font-semibold text-sm hover:bg-gray-100">
                Shop Now
              </Link>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  const banner = slides[current];

  return (
    <section className="pb-0">
      <Container>
        <div className="relative w-full h-[320px] sm:h-[400px] md:h-[480px] lg:h-[520px] overflow-hidden rounded-2xl shadow-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={banner._id + current}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0"
            >
              <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/10" />
              <div className="absolute inset-0 flex items-center">
                <div className="px-8 md:px-12 lg:px-16 py-8 md:py-10 max-w-2xl">
                  <span className="inline-block px-3 py-1 mb-6 text-xs font-semibold uppercase tracking-widest text-white/90 bg-white/15 backdrop-blur rounded-full">
                    Featured
                  </span>
                  <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-[1.15] tracking-tight">
                    {banner.title}
                  </h1>
                  {banner.subtitle && (
                    <p className="text-base md:text-xl text-white/85 mb-8 max-w-md leading-[1.7]">
                      {banner.subtitle}
                    </p>
                  )}
                  {banner.link && (
                    <Link
                      to={banner.link}
                      className="inline-flex items-center gap-2 h-12 bg-white text-gray-900 hover:bg-gray-100 px-8 rounded-full font-semibold text-sm md:text-base shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all"
                    >
                      {banner.buttonText || 'Shop Now'}
                      <FiArrowRight size={18} />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setCurrent((c) => (c - 1 + slides.length) % slides.length)}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/35 transition-colors"
                aria-label="Previous"
              >
                <FiChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={() => setCurrent((c) => (c + 1) % slides.length)}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/35 transition-colors"
                aria-label="Next"
              >
                <FiChevronRight size={22} />
              </button>
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                {slides.map((slide, i) => (
                  <button
                    key={slide._id}
                    type="button"
                    onClick={() => setCurrent(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === current ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/60'
                    }`}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
