# Frontend Completion Todo‑List (GIS‑OSS)

**Goal:** Fully synchronize the Next.js 16 frontend with the Django + DRF + PostGIS backend. This plan is **strictly ordered** – complete each phase before moving to the next.

---

## Phase 0: Environment & Configuration

- [ ] **0.1** Set up `.env.local` with `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1`
- [ ] **0.2** Configure Axios instance (`shared/lib/api.ts`) – base URL, request interceptor to attach JWT access token, response interceptor for 401 → refresh token.
- [ ] **0.3** Install additional packages: `leaflet`, `react-leaflet`, `@types/leaflet`, `sonner` (already present), `react-hook-form`, `zod` (already present).

---

## Phase 1: Authentication & User Management

- [ ] **1.1** Create AuthContext (`contexts/AuthContext.tsx`) – state: user, isAdmin, accessToken, loading; methods: login, register, logout, refreshToken, updateProfile.
- [ ] **1.2** Login page (`app/(auth)/login/page.tsx`) – form (username, password) → POST `/auth/login/` → store tokens and user → redirect.
- [ ] **1.3** Registration page (`app/(auth)/register/page.tsx`) – form (username, email, password, first_name, last_name) → POST `/auth/register/` → auto‑login.
- [ ] **1.4** Profile page (`app/(client)/profile/page.tsx`) – display user info, editable form → PUT/PATCH `/auth/profile/`.
- [ ] **1.5** Logout button – clear tokens, redirect to login.

---

## Phase 2: Public Store Pages

- [ ] **2.1** Home page – fetch `/home/` (first 8 plants), display as cards.
- [ ] **2.2** Product listing (`/products`) – filter by category, branch, pH; pagination.
- [ ] **2.3** Product detail (`/products/[id]`) – show stock per branch, "Add to cart", "Check suitability" button.
- [ ] **2.4** Cart page – manage items in localStorage, quantity, subtotal.

---

## Phase 3: Order Workflow

- [ ] **3.1** Checkout page – form (full_name, phone, address, location_coord) → POST `/orders/checkout/`.
- [ ] **3.2** Order history (`/orders`) – list orders, cancel pending orders.
- [ ] **3.3** Order detail (`/orders/[id]`) – show items, status.

---

## Phase 4: GIS Features

- [ ] **4.1** Map component (Leaflet) – fetch `/gis/store-locations/`, add markers with popups.
- [ ] **4.2** Suitability page (`/gis/suitability`) – plant selector + clickable map → GET `/gis/check-suitability/?lat=...&lng=...&plant_id=...` → display result.
- [ ] **4.3** Stores map (`/gis/stores`) – standalone store locator.

---

## Phase 5: Admin Dashboard (Role‑Based)

- [ ] **5.1** Admin layout – protect routes with middleware; sidebar.
- [ ] **5.2** Dashboard (`/admin/dashboard`) – stats from `/admin/dashboard/`.
- [ ] **5.3** CRUD for Categories – list, create, edit, delete.
- [ ] **5.4** CRUD for Plants – image upload, validation (min_ph ≤ max_ph, price > 0).
- [ ] **5.5** CRUD for Stocks – assign branch, plant, quantity.
- [ ] **5.6** CRUD for Branches – address, phone, radius, location picker on map.
- [ ] **5.7** Manage Orders – list all, update status.
- [ ] **5.8** Manage Users – list, delete.

---

## Phase 6: Security & UX

- [ ] **6.1** Middleware – protect client/admin routes, check `is_staff` for admin.
- [ ] **6.2** Axios error interceptor → toast notifications.
- [ ] **6.3** Auto‑logout on refresh token failure.
- [ ] **6.4** Loading skeletons.
- [ ] **6.5** Responsive Tailwind CSS.

---

## Phase 7: Testing & Deployment

- [ ] **7.1** Test all flows with backend running.
- [ ] **7.2** Add test data (plants, branches, stocks) via admin or fixtures.
- [ ] **7.3** Run `npm run build`, deploy to Vercel (or other host).

---

**Latest best practices:** Next.js 16 App Router, React 19, shadcn/ui, Leaflet, react‑hook‑form + Zod, JWT with refresh rotation, httpOnly cookies for refresh token (optional).