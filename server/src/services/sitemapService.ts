import { Product } from '../models/Product';
import { Category } from '../models/Category';

export const generateSitemap = async (baseUrl: string): Promise<string> => {
  const [products, categories] = await Promise.all([
    Product.find({ isActive: true }).select('slug updatedAt'),
    Category.find({ isActive: true }).select('slug updatedAt'),
  ]);

  const staticPages = ['', '/products', '/about', '/contact', '/faq'];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  staticPages.forEach((page) => {
    xml += `  <url><loc>${baseUrl}${page}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>\n`;
  });

  categories.forEach((cat) => {
    xml += `  <url><loc>${baseUrl}/products?category=${cat.slug}</loc><lastmod>${cat.updatedAt.toISOString()}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>\n`;
  });

  products.forEach((product) => {
    xml += `  <url><loc>${baseUrl}/products/${product.slug}</loc><lastmod>${product.updatedAt.toISOString()}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>\n`;
  });

  xml += '</urlset>';
  return xml;
};
