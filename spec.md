# HardwareHub — Business Hardware Product Catalog

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Public product catalog page showing hardware products with images, names, descriptions, price, and category
- Admin dashboard to add, edit, and delete hardware products
- Product image upload via blob storage
- Product categories (e.g. Tools, Fasteners, Electrical, Plumbing, Safety)
- Search and filter by category on the public catalog
- Product detail view/modal
- Role-based access: admins manage products, public visitors browse

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Select `authorization` and `blob-storage` Caffeine components
2. Generate Motoko backend with:
   - Product data model: id, name, description, price, category, imageId, stock, createdAt
   - CRUD operations for products (admin only)
   - Category listing
   - Public product queries (list, filter by category, search)
3. Frontend:
   - Public catalog page with product grid, category filter tabs, search
   - Product detail modal
   - Admin dashboard: product list table, add/edit product form with image upload
   - Auth-gated admin routes
