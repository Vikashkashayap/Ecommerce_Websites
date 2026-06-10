import { Response } from 'express';
import { CMS } from '../models/CMS';
import { Banner } from '../models/Banner';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../utils/AppError';
import { generateSitemap } from '../services/sitemapService';

const getOrCreateCMS = async () => {
  let cms = await CMS.findOne();
  if (!cms) {
    cms = await CMS.create({
      homepageSections: [
        { id: 'hero', type: 'hero', title: 'Hero Slider', isActive: true, order: 0, config: {} },
        { id: 'categories', type: 'categories', title: 'Shop by Category', isActive: true, order: 1, config: {} },
        { id: 'featured', type: 'featured', title: 'Featured Products', isActive: true, order: 2, config: {} },
        { id: 'popular', type: 'popular', title: 'Popular Products', isActive: true, order: 3, config: {} },
        { id: 'topRated', type: 'topRated', title: 'Top Rated', isActive: true, order: 4, config: {} },
        { id: 'newArrivals', type: 'newArrivals', title: 'New Arrivals', isActive: true, order: 5, config: {} },
        { id: 'dealOfDay', type: 'dealOfDay', title: 'Deal of the Day', isActive: true, order: 6, config: {} },
        { id: 'flashSale', type: 'flashSale', title: 'Flash Sale', isActive: true, order: 7, config: {} },
        { id: 'testimonials', type: 'testimonials', title: 'Testimonials', isActive: true, order: 8, config: {} },
        { id: 'newsletter', type: 'newsletter', title: 'Newsletter', isActive: true, order: 9, config: {} },
      ],
    });
  }
  return cms;
};

export const getCMS = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const cms = await getOrCreateCMS();
  res.json({ success: true, data: cms });
});

export const updateCMS = asyncHandler(async (req: AuthRequest, res: Response) => {
  const cms = await CMS.findOneAndUpdate({}, req.body, { new: true, upsert: true });
  res.json({ success: true, data: cms });
});

export const updateHomepageSections = asyncHandler(async (req: AuthRequest, res: Response) => {
  const cms = await CMS.findOneAndUpdate({}, { homepageSections: req.body.sections }, { new: true, upsert: true });
  res.json({ success: true, data: cms });
});

export const getBanners = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { position } = req.query;
  const now = new Date();
  const filter: Record<string, unknown> = {
    isActive: true,
    $and: [
      { $or: [{ startsAt: { $exists: false } }, { startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: { $exists: false } }, { endsAt: null }, { endsAt: { $gte: now } }] },
    ],
  };
  if (position) filter.position = position;
  const banners = await Banner.find(filter).sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: banners });
});

export const getManageBanners = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { position } = req.query;
  const filter: Record<string, unknown> = {};
  if (position) filter.position = position;
  const banners = await Banner.find(filter)
    .populate('vendor', 'storeName')
    .sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: banners });
});

export const createBanner = asyncHandler(async (req: AuthRequest, res: Response) => {
  const banner = await Banner.create(req.body);
  res.status(201).json({ success: true, data: banner });
});

export const updateBanner = asyncHandler(async (req: AuthRequest, res: Response) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!banner) throw new AppError('Banner not found', 404);
  res.json({ success: true, data: banner });
});

export const deleteBanner = asyncHandler(async (req: AuthRequest, res: Response) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) throw new AppError('Banner not found', 404);
  res.json({ success: true, message: 'Banner deleted' });
});

export const getSitemap = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const baseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const xml = await generateSitemap(baseUrl);
  res.type('application/xml').send(xml);
});

export const getFAQs = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const cms = await getOrCreateCMS();
  res.json({ success: true, data: cms.faqs.filter((f) => f.isActive) });
});
