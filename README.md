# ShopVerse - Production E-Commerce Platform

A full-stack MERN e-commerce platform with Customer Website, Admin Dashboard, and Vendor Dashboard.

## Tech Stack

**Frontend:** React (Vite), TypeScript, Tailwind CSS, Redux Toolkit, React Query, Framer Motion

**Backend:** Node.js, Express.js, MongoDB, Mongoose

**Services:** Cloudinary, Razorpay, JWT Auth, Google OAuth

## Project Structure

```
├── client/          # React frontend (3 panels)
├── server/          # Express API
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account
- Cloudinary account (optional, for image uploads)
- Razorpay account (optional, for payments)

### Installation

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Environment Setup

Copy `server/.env.example` to `server/.env` and configure:

- `MONGODB_URI` - MongoDB connection string
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`
- `CLOUDINARY_*` - Cloudinary credentials
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`
- `GOOGLE_CLIENT_ID` - For Google login
- `SMTP_*` - For email notifications

### Seed Database

```bash
cd server
npm run seed
```

**Demo Accounts:**
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shopverse.com | Admin@123 |
| Vendor | vendor@shopverse.com | Vendor@123 |
| Customer | customer@shopverse.com | Customer@123 |

### Run Development

```bash
# Terminal 1 - Start API server
cd server
npm run dev

# Terminal 2 - Start frontend
cd client
npm run dev
```

- **Customer Site:** http://localhost:5173
- **Admin Panel:** http://localhost:5173/admin
- **Vendor Panel:** http://localhost:5173/vendor
- **API:** http://localhost:5000/api

## Features

### Customer Website
- Hero slider, categories, featured/popular/top-rated products
- Product search, filters (category, brand, price, rating)
- Product detail with zoom, variants, reviews
- Cart, wishlist, coupon codes
- Checkout (Razorpay + COD)
- Customer dashboard (orders, addresses, profile)

### Admin Panel
- Revenue & analytics dashboard
- Product/Category/Brand/Coupon management
- Order management with status updates
- User management (block/delete)
- CMS (homepage sections, banners, SEO, FAQ)
- Review moderation

### Vendor Panel
- Revenue & order analytics
- Product management
- Order status updates
- Wallet & withdrawal requests

### Advanced Features
- Dynamic homepage builder
- GST invoice generation
- Abandoned cart recovery
- Low stock alerts
- Email & WhatsApp notifications
- Sitemap generation
- Multi-vendor support
- Inventory tracking

## API Endpoints

| Module | Base Path |
|--------|-----------|
| Auth | `/api/auth` |
| Products | `/api/products` |
| Orders | `/api/orders` |
| Cart | `/api/cart` |
| Admin | `/api/admin` |
| Vendor | `/api/vendor` |
| CMS | `/api/cms` |

## Production Build

```bash
cd client && npm run build
cd ../server && npm run build
```
