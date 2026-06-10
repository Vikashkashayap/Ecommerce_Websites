import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';
import BreadcrumbBar from '../components/layout/BreadcrumbBar';
import Container from '../components/ui/Container';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    toast.success('Message sent successfully!');
    setForm({ name: '', email: '', subject: '', message: '' });
    setLoading(false);
  };

  return (
    <>
      <Helmet><title>Contact Us - ShopVerse</title></Helmet>
      <BreadcrumbBar items={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]} title="Contact Us" />

      <div className="sv-page bg-white">
        <Container>
          <div className="grid lg:grid-cols-2 sv-grid-section">
            <div className="sv-card">
              <h2 className="sv-section-title mb-8">Get In Touch</h2>
              <form onSubmit={handleSubmit} className="sv-form-stack">
                <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                <Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
                <div className="w-full">
                  <label className="sv-label">Message</label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    rows={5}
                    required
                    className="sv-input h-auto py-3 resize-none"
                    placeholder="Your message..."
                  />
                </div>
                <Button type="submit" isLoading={loading} size="lg" className="rounded-full px-10 w-fit">
                  Send Message
                </Button>
              </form>
            </div>

            <div className="sv-card">
              <h2 className="sv-section-title mb-6">Contact Info</h2>
              <p className="sv-body mb-8">
                Our platform brings you a world of premium products, curated just for you,
                all accessible with a simple click.
              </p>
              <div className="flex flex-col gap-8">
                {[
                  { icon: FiMail, label: 'Email', value: 'support@shopverse.com', href: 'mailto:support@shopverse.com' },
                  { icon: FiPhone, label: 'Phone', value: '+91 98765 43210', href: 'tel:+919876543210' },
                  { icon: FiMapPin, label: 'Address', value: 'ShopVerse HQ, Sector 18, Noida, Uttar Pradesh, India 201301' },
                ].map(({ icon: Icon, label, value, href }) => (
                  <div key={label} className="flex items-start gap-4">
                    <div className="shrink-0 w-12 h-12 rounded-full border-2 border-primary flex items-center justify-center text-primary">
                      <Icon size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 mb-1">{label}</p>
                      {href ? (
                        <a href={href} className="sv-body text-sm hover:text-primary transition-colors">{value}</a>
                      ) : (
                        <p className="sv-body text-sm">{value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </div>
    </>
  );
}
