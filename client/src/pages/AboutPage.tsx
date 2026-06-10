import { Helmet } from 'react-helmet-async';
import BreadcrumbBar from '../components/layout/BreadcrumbBar';
import PageSection from '../components/ui/PageSection';

export default function AboutPage() {
  return (
    <>
      <Helmet><title>About Us - ShopVerse</title></Helmet>
      <BreadcrumbBar items={[{ label: 'Home', to: '/' }, { label: 'About us' }]} title="About us" />
      <PageSection>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="sv-section-title mb-6">Who We Are</h2>
          <p className="sv-body text-base">
            ShopVerse brings you a world of premium products, curated just for you.
            We are committed to quality, fast delivery, and an exceptional shopping experience
            for every customer across India.
          </p>
        </div>
      </PageSection>
    </>
  );
}
