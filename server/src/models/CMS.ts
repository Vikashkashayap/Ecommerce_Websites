import mongoose, { Document, Schema } from 'mongoose';

export interface IHomeSection {
  id: string;
  type: string;
  title: string;
  subtitle?: string;
  isActive: boolean;
  order: number;
  config: Record<string, unknown>;
}

export interface IFAQ {
  question: string;
  answer: string;
  order: number;
  isActive: boolean;
}

export interface IFooterLink {
  label: string;
  url: string;
}

export interface IFooterColumn {
  title: string;
  links: IFooterLink[];
}

export interface ICMS extends Document {
  homepageSections: IHomeSection[];
  footer: {
    columns: IFooterColumn[];
    copyright: string;
    socialLinks: { platform: string; url: string }[];
  };
  faqs: IFAQ[];
  seo: {
    siteTitle: string;
    siteDescription: string;
    keywords: string[];
    ogImage?: string;
  };
  testimonials: {
    name: string;
    role?: string;
    avatar?: string;
    content: string;
    rating: number;
    isActive: boolean;
  }[];
  newsletter: {
    title: string;
    subtitle: string;
    isActive: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const cmsSchema = new Schema<ICMS>(
  {
    homepageSections: [
      {
        id: String,
        type: String,
        title: String,
        subtitle: String,
        isActive: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
        config: { type: Schema.Types.Mixed },
      },
    ],
    footer: {
      columns: [
        {
          title: String,
          links: [{ label: String, url: String }],
        },
      ],
      copyright: { type: String, default: '© 2024 ShopVerse. All rights reserved.' },
      socialLinks: [{ platform: String, url: String }],
    },
    faqs: [
      {
        question: String,
        answer: String,
        order: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true },
      },
    ],
    seo: {
      siteTitle: { type: String, default: 'ShopVerse - Premium E-Commerce' },
      siteDescription: { type: String, default: 'Discover premium products at unbeatable prices' },
      keywords: [{ type: String }],
      ogImage: String,
    },
    testimonials: [
      {
        name: String,
        role: String,
        avatar: String,
        content: String,
        rating: { type: Number, default: 5 },
        isActive: { type: Boolean, default: true },
      },
    ],
    newsletter: {
      title: { type: String, default: 'Subscribe to our newsletter' },
      subtitle: { type: String, default: 'Get the latest deals and updates' },
      isActive: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const CMS = mongoose.model<ICMS>('CMS', cmsSchema);
