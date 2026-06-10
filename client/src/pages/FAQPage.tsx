import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import api from '../services/api';
import Container from '../components/ui/Container';
import PageHeader from '../components/ui/PageHeader';

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { data: faqs } = useQuery({
    queryKey: ['faqs'],
    queryFn: async () => (await api.get('/cms/faqs')).data.data,
  });

  return (
    <>
      <Helmet><title>FAQ - ShopVerse</title></Helmet>
      <div className="sv-page">
        <Container>
          <div className="max-w-3xl mx-auto">
            <PageHeader title="Frequently Asked Questions" className="text-center [&_h1]:mx-auto" />
            <div className="flex flex-col gap-4">
              {faqs?.map((faq: { question: string; answer: string }, i: number) => (
                <div key={i} className="sv-card p-0 overflow-hidden">
                  <button
                    onClick={() => setOpenIndex(openIndex === i ? null : i)}
                    className="w-full flex items-center justify-between p-5 md:p-6 text-left font-medium hover:bg-gray-50 gap-4"
                  >
                    {faq.question}
                    <FiChevronDown className={`shrink-0 transition-transform ${openIndex === i ? 'rotate-180' : ''}`} />
                  </button>
                  {openIndex === i && (
                    <div className="px-5 md:px-6 pb-5 md:pb-6 sv-body text-sm border-t border-gray-100 pt-4">{faq.answer}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Container>
      </div>
    </>
  );
}
