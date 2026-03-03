# Deal Theory Store

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add

**Backend:**
- `Product` data type: id, name, description, price (Nat), category (Fashion | Gadgets | Accessories | Trending | NewDrops), affiliateLink, imageUrl, isFeatured, sortOrder, createdAt
- `BlogPost` data type: id, title, slug, excerpt, introText, bodyContent (rich text as Text), featuredImageUrl, category, isPublished, metaTitle, metaDescription, createdAt, updatedAt
- CRUD operations for products: createProduct, updateProduct, deleteProduct, getProducts, getProductsByCategory, getFeaturedProduct
- CRUD operations for blog posts: createBlogPost, updateBlogPost, deleteBlogPost, getBlogPosts, getBlogPostBySlug, publishBlogPost
- Admin authentication using authorization component
- Seed sample products (3 Fashion, 3 Gadgets, 2 Accessories, 2 Trending/New Drops)
- Seed sample blog posts (3 posts across categories)

**Frontend pages:**
- `/` — Homepage with Hero, Feature Highlights, Product Grid, Featured Drop, About, Footer
- `/blog` — Blog listing page with category filters
- `/blog/:slug` — Blog post detail page
- `/admin` — Protected admin dashboard (login-gated)
- `/admin/products` — Product management (add/edit/delete, set featured)
- `/admin/blog` — Blog post management (add/edit/publish/delete)

### Modify
- Nothing (new project)

### Remove
- Nothing (new project)

## Implementation Plan

1. Select components: `authorization`, `blob-storage`
2. Generate Motoko backend with Product and BlogPost entities, full CRUD, admin-only mutations, seed data
3. Build frontend:
   - Global theme: `#0f0f0f` background, `#f5b642` gold accent, Inter/Geist sans-serif
   - Hero section: centered, gold radial glow, brand name, tagline, headline, subtext, two CTAs
   - Feature highlights: 4-icon grid with gold line icons
   - Product grid: filter tabs (All, Fashion, Gadgets, Accessories, Trending, New Drops), sort control, 3-4 col desktop / 2 col mobile cards
   - Featured Drop: split layout (image left, details right), gold accents
   - About section: brand copy
   - Footer: Instagram link, contact email, affiliate disclaimer, copyright
   - Blog listing: card grid, category filters
   - Blog post detail: full reading layout, product images, View Deal buttons
   - Admin dashboard: product CRUD form with blob-storage image upload, blog post CRUD with rich body, SEO fields, publish toggle
   - All affiliate links `target="_blank" rel="noopener noreferrer"`
   - Mobile-first responsive layout throughout
