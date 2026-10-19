import React from 'react';
import { useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import QuickFeatures from './components/QuickFeatures';
import CategoryGrid from './components/CategoryGrid';
import FlashDeals from './components/FlashDeals';
import DealSection from './components/DealSection';
import ProductCatalog from './components/ProductCatalog';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import LocationModal from './components/LocationModal';
import QuickViewModal from './components/QuickViewModal';
import LoginModal from './components/LoginModal';
import Toast from './components/Toast';
import MobileBottomNav from './components/MobileBottomNav';
import { PRODUCTS } from './data/mockData';
import { selectAuthToken } from './store/userSlice';
import { useGetProfileQuery } from './store/api/authApi';

function App() {
  const token = useSelector(selectAuthToken);

  // Automatically fetch profile using RTK Query when authenticated token exists
  useGetProfileQuery(undefined, { skip: !token });

  const festiveProducts = PRODUCTS.filter((p) => p.isFestiveSpecial);
  const laundryProducts = PRODUCTS.filter((p) => p.isLaundryCare);
  const babyProducts = PRODUCTS.filter((p) => p.isBabySpecial);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col selection:bg-rkmart-700 selection:text-white">
      {/* Sticky Header Navigation */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="flex-1 pb-12">
        {/* Promotional Hero Carousel Banner */}
        <HeroBanner />

        {/* 4-Feature USP Bar */}
        <QuickFeatures />

        {/* Category Visual Grid with Clevup CDN graphics */}
        <CategoryGrid />

        {/* Flash Deals of the Day with Live Countdown */}
        <FlashDeals />

        {/* Curated Deal Rails matching RK Smart Store */}
        <DealSection
          title="Ganpati Bappa Special & Festive Sweets"
          subtitle="Modak ingredients, pure cow ghee, namkeens & gift boxes"
          badge="Festive Season"
          badgeColor="bg-amber-100 text-amber-800"
          categoryFilter="packaged-food"
          products={festiveProducts}
        />

        <DealSection
          title="Laundry & Home Hygiene Essentials"
          subtitle="Top brand detergents, fabric conditioners & surface cleaners"
          badge="Clean Home"
          badgeColor="bg-blue-100 text-blue-800"
          categoryFilter="home-kitchen"
          products={laundryProducts}
        />

        <DealSection
          title="Baby Care & Diapers Corner"
          subtitle="Gentle baby washes, lotion & all-round protection diapers"
          badge="Mom & Baby"
          badgeColor="bg-pink-100 text-pink-800"
          categoryFilter="baby-care"
          products={babyProducts}
        />

        {/* Complete Interactive Product Catalog with filters, search, and sorting */}
        <ProductCatalog />
      </main>

      {/* Comprehensive Footer */}
      <Footer />

      {/* Interactive Global Modals & Drawers */}
      <CartDrawer />
      <LocationModal />
      <QuickViewModal />
      <LoginModal />
      <Toast />
      <MobileBottomNav />
    </div>
  );
}

export default App;
