import { Link } from 'react-router-dom';
import {
  FiMail, FiPhone, FiMapPin, FiInstagram, FiArrowUp,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import {
  SiVisa, SiMastercard, SiPaypal, SiAmericanexpress,
} from 'react-icons/si';
import Container from '../ui/Container';

const WHATSAPP_NUMBER = '919876543210';

const quickLinksLeft = [
  { to: '#', label: 'About us', external: true },
  { to: '#', label: 'Cookie Policy', external: true },
  { to: '#', label: 'Purchasing Policy', external: true },
  { to: '/cart', label: 'Shopping cart' },
  { to: '/dashboard/orders', label: 'Order Tracking' },
];

const quickLinksRight = [
  { to: '#', label: 'Privacy Policy', external: true },
  { to: '#', label: 'Terms and Conditions', external: true },
  { to: '#', label: 'Contact us', external: true },
  { to: '/dashboard', label: 'My account' },
  { to: '/faq', label: 'Delivery Information' },
];

const VEGGIE_PATTERN = `url("data:image/svg+xml,%3Csvg width='120' height='120' viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%230F766E' stroke-width='1' stroke-opacity='0.06'%3E%3Cpath d='M20 80 Q30 60 40 80 Q50 100 60 80'/%3E%3Cellipse cx='90' cy='30' rx='8' ry='10'/%3E%3Cpath d='M15 25 L15 45 M10 35 L20 35'/%3E%3Cpath d='M70 15 Q75 5 80 15 Q85 25 90 15'/%3E%3Ccircle cx='55' cy='105' r='6'/%3E%3Cpath d='M100 70 Q105 55 110 70'/%3E%3C/g%3E%3C/svg%3E")`;

function PaymentBadges({ compact = false }: { compact?: boolean }) {
  const size = compact ? 28 : 32;
  const gap = compact ? 'gap-2' : 'gap-2';

  return (
    <div className={`flex flex-wrap items-center ${gap}`}>
      <span className="inline-flex items-center justify-center h-7 px-1.5 bg-white border border-gray-200 rounded shadow-sm" title="Visa">
        <SiVisa size={size} className="text-[#1A1F71]" />
      </span>
      <span className="inline-flex items-center justify-center h-7 px-1.5 bg-white border border-gray-200 rounded shadow-sm" title="Mastercard">
        <SiMastercard size={size} className="text-[#EB001B]" />
      </span>
      <span className="inline-flex items-center justify-center h-7 px-1.5 bg-white border border-gray-200 rounded shadow-sm" title="PayPal">
        <SiPaypal size={size} className="text-[#003087]" />
      </span>
      <span className="inline-flex items-center justify-center h-7 px-1.5 bg-white border border-gray-200 rounded shadow-sm" title="American Express">
        <SiAmericanexpress size={size} className="text-[#006FCF]" />
      </span>
      <span className="inline-flex items-center justify-center h-7 px-2 bg-white border border-gray-200 rounded shadow-sm text-[9px] font-bold text-[#1A1F71] tracking-tight" title="Visa Electron">
        VISA
      </span>
      <span className="inline-flex items-center justify-center h-7 px-2 bg-white border border-gray-200 rounded shadow-sm text-[9px] font-bold text-[#CC0000] tracking-tight" title="Maestro">
        Maestro
      </span>
    </div>
  );
}

function ContactItem({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof FiMail;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-5">
      <div className="shrink-0 w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-primary flex items-center justify-center shadow-sm">
        <Icon className="text-white" size={24} />
      </div>
      <div className="min-w-0">
        <p className="font-bold text-gray-900 text-base mb-1">{label}</p>
        <div className="sv-body text-sm">{children}</div>
      </div>
    </div>
  );
}

function QuickLink({
  to,
  label,
  external,
}: {
  to: string;
  label: string;
  external?: boolean;
}) {
  const className = 'text-sm text-gray-600 hover:text-primary transition-colors';
  return external ? (
    <a href={to} className={className}>{label}</a>
  ) : (
    <Link to={to} className={className}>{label}</Link>
  );
}

export default function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="mt-auto relative">
      <div
        className="relative bg-[#f0f7f4] overflow-hidden"
        style={{ backgroundImage: VEGGIE_PATTERN }}
      >
        <div className="sv-section">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-0">
              <div className="lg:pr-12 lg:border-r lg:border-gray-200/80 flex flex-col gap-8">
                <PaymentBadges />
                <p className="sv-body text-sm max-w-xs">
                  Our platform brings you a world of premium products, curated just for you,
                  all accessible with a simple click.
                </p>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="inline-flex w-10 h-10 rounded-full bg-primary text-white items-center justify-center hover:bg-primary-dark shadow-md transition-colors"
                >
                  <FiInstagram size={18} />
                </a>
              </div>

              <div className="lg:px-12 lg:border-r lg:border-gray-200/80 flex flex-col gap-8 lg:gap-10">
                <ContactItem icon={FiMail} label="Email">
                  <a href="mailto:support@shopverse.com" className="hover:text-primary transition-colors">
                    support@shopverse.com
                  </a>
                </ContactItem>
                <ContactItem icon={FiPhone} label="Phone">
                  <a href="tel:+919876543210" className="hover:text-primary transition-colors">
                    +91 98765 43210
                  </a>
                </ContactItem>
                <ContactItem icon={FiMapPin} label="Address">
                  ShopVerse HQ, Sector 18, Noida,
                  <br />
                  Uttar Pradesh, India 201301
                </ContactItem>
              </div>

              <div className="lg:pl-12">
                <h4 className="sv-section-title mb-8">Quick links</h4>
                <div className="grid grid-cols-2 gap-x-8">
                  <ul className="flex flex-col gap-4">
                    {quickLinksLeft.map((link) => (
                      <li key={link.label}>
                        <QuickLink {...link} />
                      </li>
                    ))}
                  </ul>
                  <ul className="flex flex-col gap-4">
                    {quickLinksRight.map((link) => (
                      <li key={link.label}>
                        <QuickLink {...link} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Container>
        </div>

        <div className="border-t border-gray-200/80 bg-[#e8f2ee]/60">
          <Container>
            <div className="py-5 flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-xs sm:text-sm text-gray-500 text-center sm:text-left">
                Copyright © {new Date().getFullYear()}. All rights reserved by{' '}
                <span className="font-semibold text-primary">ShopVerse</span>
              </p>
              <PaymentBadges compact />
            </div>
          </Container>
        </div>
      </div>

      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-6 left-6 z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#20bd5a] hover:shadow-xl flex items-center justify-center transition-all"
      >
        <FaWhatsapp size={26} />
      </a>

      <button
        type="button"
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full bg-primary text-white shadow-lg hover:bg-primary-dark hover:shadow-xl flex items-center justify-center transition-all"
        aria-label="Scroll to top"
      >
        <FiArrowUp size={20} />
      </button>
    </footer>
  );
}
