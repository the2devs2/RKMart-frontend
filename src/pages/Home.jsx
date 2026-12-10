import React from 'react';
import { useSelector } from 'react-redux';
import HeroBanner from '../components/HeroBanner';
import QuickFeatures from '../components/QuickFeatures';
import CategoryGrid from '../components/CategoryGrid';
import FlashDeals from '../components/FlashDeals';
import DealSection from '../components/DealSection';
import ProductCatalog from '../components/ProductCatalog';
import { selectFeaturedProducts, selectCatalogStatus } from '../store/productsSlice';

export default function Home() {
  // Items already in Flash Deals are not repeated in Featured Picks.
  const featured = useSelector(selectFeaturedProducts).filter((p) => !p.discount);
  const status = useSelector(selectCatalogStatus);

  return (
    <>
      {status === 'failed' && (
        <div className="max-w-7xl mx-auto px-4 pt-4">
          <p className="text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-100 rounded-xl px-4 py-3">
            We couldn't load the store right now. Please check your connection and refresh the page.
          </p>
        </div>
      )}
      <HeroBanner />
      <QuickFeatures />
      <CategoryGrid />
      <FlashDeals />
      <DealSection
        title="Featured Picks"
        subtitle="Hand-picked favourites from RK Mart"
        badge="Top Picks"
        badgeColor="bg-amber-100 text-amber-800"
        products={featured.slice(0, 8)}
      />
      <ProductCatalog />
    </>
  );
}
