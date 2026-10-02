# RK Mart (RK Smart Store) — Frontend

A high-performance, modern, and responsive e-commerce web application for **RK Smart Store** (RK Mega Mart), built with **React**, **Tailwind CSS (v3)**, and **Redux Toolkit (RTK)**.

---

## 🚀 Live Tech Stack

- **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) with curated brand color palette (`#97134D` primary brand crimson, `#FF7222` sale accent)
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/) + [React Redux](https://react-redux.js.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Typography**: Google Font *Plus Jakarta Sans*

---

## 🛒 Features & Design Overview

- **⚡ Superfast 10-15 Min Delivery Promise**: Express delivery announcement bar, delivery badges, and store operating hours (7:00 AM – 11:00 PM).
- **🛍️ Brand Assets & Layout from Live Site**:
  - Store Logo & punchline: *"Buy from your own store RK Mega Mart"*
  - Genuine Clevup CDN graphics & banners from `https://www.rksmartstore.com/`
  - 11 Core Categories (Packaged Food, Dry Fruits & Cereals, Baby Care, Tea & Coffee, Health & OTC, Dairy & Frozen, Bakery & Biscuits, Oil & Masala, Atta Rice & Dal, Home & Kitchen, Personal Care)
- **🔥 Top Deals & Curated Collections**:
  - Flash Deals with a live ticking countdown timer
  - *Ganpati Bappa Special & Festive Treats*
  - *Laundry & Home Hygiene Essentials*
  - *Baby Care & Diaper Corner*
- **🔍 Smart Search & Category Filter**:
  - Live search bar with instant autocomplete pill suggestions
  - Category filter pills with product counts
  - Sorting options: Bestsellers, Highest Discount, Price Low to High, Price High to Low
- **📦 Interactive Product Cards**:
  - Unit / pack size selector (e.g. 500g, 1kg, 5L)
  - Savings tags & MRP strikethrough
  - Interactive "ADD" button transforming into `- [quantity] +` stepper
  - Wishlist toggle with reactive floating toast notifications
  - Quick View modal
- **💳 Slide-Over Cart Drawer**:
  - Real-time animated **Free Delivery Progress Meter** (orders ≥ ₹299 get Free Delivery)
  - Itemized cart with quantity steppers and delete actions
  - Coupon Code support (try `RKMART50` for flat ₹50 OFF)
  - Itemized bill breakdown (MRP, Discounts, Delivery Fee, Handling Fee, Total Savings)
  - One-click checkout with celebratory order confirmation
- **📍 Location Selector Modal**:
  - "Use My Current Location" GPS detection simulator
  - 6-digit Pincode validator
  - Saved addresses switcher (Home, Office, etc.)
- **📱 Responsive & Mobile-First**:
  - Fixed mobile bottom navigation (Home, Categories, Offers, Cart badge, Profile)
  - Slide-down mobile category drawer

---

## 🗂️ Project Directory Structure

```
RKMart/
├── public/
├── src/
│   ├── components/
│   │   ├── CartDrawer.jsx       # Slide-over cart drawer with free delivery meter & bill breakdown
│   │   ├── CategoryGrid.jsx     # Visual category cards with authentic Clevup CDN graphics
│   │   ├── DealSection.jsx      # Themed collection rails (Festive, Laundry, Baby Care)
│   │   ├── FlashDeals.jsx       # Flash deals with live countdown timer
│   │   ├── Footer.jsx           # Store policies, category links, timings, payment badges
│   │   ├── HeroBanner.jsx       # Auto-sliding promotional carousel banners
│   │   ├── LocationModal.jsx    # GPS detection, pincode check, and address picker
│   │   ├── LoginModal.jsx       # Phone OTP authentication modal
│   │   ├── MobileBottomNav.jsx  # Bottom navigation bar for mobile screens
│   │   ├── Navbar.jsx           # Top header, live search, location trigger, cart counter
│   │   ├── ProductCard.jsx      # Product card with quantity stepper, pack selector, wishlist
│   │   ├── ProductCatalog.jsx   # Filter pills, sorting dropdown, and product grid
│   │   ├── QuickFeatures.jsx    # 4-feature USP banner (10-15 Min Delivery, Best Prices, etc.)
│   │   ├── QuickViewModal.jsx   # Product closeup, details & nutritional highlights
│   │   └── Toast.jsx            # Floating reactive notifications
│   ├── data/
│   │   └── mockData.js          # Authenticated store info, banners, categories, products
│   ├── store/
│   │   ├── index.js             # Redux store configuration
│   │   ├── cartSlice.js         # Cart state, quantities, coupon logic, totals, localStorage
│   │   ├── productsSlice.js     # Products, categories, search, sorting, wishlist, API hooks
│   │   ├── userSlice.js         # User authentication, active delivery address, saved addresses
│   │   └── uiSlice.js           # Modal visibility (cart, location, login, quick-view, toast)
│   ├── App.jsx                  # Main application orchestrator
│   ├── index.css                # Tailwind base, utilities, and custom scrollbar
│   └── main.jsx                 # React root mounted with Redux Provider
├── index.html                   # HTML entry point with Google Fonts & SEO tags
├── tailwind.config.js           # Tailwind theme extending RK Mart brand colors
├── postcss.config.js            # PostCSS configuration
├── vite.config.js               # Vite configuration (port 3000)
└── package.json                 # Dependencies & scripts
```

---

## 🔌 Redux State & Future API Integration Guide

The Redux store is structured cleanly under `src/store/` to make backend API integration simple:

### 1. Integrating Product & Category APIs
In [productsSlice.js](file:///d:/Freelancing%20Project/RKMart/src/store/productsSlice.js), replace the local array or use `createAsyncThunk` / RTK Query:
```javascript
import { createAsyncThunk } from '@reduxjs/toolkit';

export const fetchProducts = createAsyncThunk('products/fetchProducts', async (categoryId) => {
  const response = await fetch(`/api/products?category=${categoryId || ''}`);
  return await response.json();
});
```

### 2. Integrating Cart & Checkout APIs
In [cartSlice.js](file:///d:/Freelancing%20Project/RKMart/src/store/cartSlice.js), hook into your `/api/cart` or `/api/orders`:
```javascript
export const placeOrder = createAsyncThunk('cart/placeOrder', async (orderData) => {
  const response = await fetch('/api/orders/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  });
  return await response.json();
});
```

### 3. Integrating Authentication APIs
In [userSlice.js](file:///d:/Freelancing%20Project/RKMart/src/store/userSlice.js), replace dummy OTP with your SMS / backend auth endpoint.

---

## 🏃 Getting Started Locally

```bash
# 1. Install dependencies
npm install

# 2. Run the Vite development server
npm run dev

# 3. Open in your browser
http://localhost:3000
```
