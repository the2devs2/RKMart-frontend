import React, { useState, useEffect } from 'react';
import { Sparkles, Timer, Flame, ChevronRight } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectDiscountedProducts, selectAllProducts } from '../store/productsSlice';
import ProductCard from './ProductCard';
import { useGetActiveOfferQuery } from '../store/api/shopApi';

// Time left until the offer's end, as days/hours/minutes/seconds.
const remaining = (endsAt) => {
  const total = Math.max(0, Math.floor((new Date(endsAt) - Date.now()) / 1000));
  return { total, days: Math.floor(total / 86400), hours: Math.floor((total % 86400) / 3600), minutes: Math.floor((total % 3600) / 60), seconds: total % 60 };
};

const FlashDeals = () => {
  const { data: offer } = useGetActiveOfferQuery(undefined, { pollingInterval: 60000, refetchOnFocus: true });
  const discounted = useSelector(selectDiscountedProducts);
  const allProducts = useSelector(selectAllProducts);
  const [timeLeft, setTimeLeft] = useState(() => remaining(offer?.ends_at));

  useEffect(() => {
    if (!offer) return undefined;
    setTimeLeft(remaining(offer.ends_at));
    const timer = setInterval(() => setTimeLeft(remaining(offer.ends_at)), 1000);
    return () => clearInterval(timer);
  }, [offer]);

  // The admin's chosen products; with none chosen, every discounted product.
  const flashProducts = offer?.product_ids?.length
    ? allProducts.filter((p) => offer.product_ids.includes(Number(p.id)))
    : discounted;

  if (!offer || timeLeft.total <= 0 || flashProducts.length === 0) return null;

  const formatNum = (n) => String(n).padStart(2, '0');

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      {/* Flash Header with Live Timer */}
      <div className="bg-gradient-to-r from-rkmart-700 via-rose-700 to-rkaccent p-4 sm:p-6 rounded-3xl text-white shadow-soft mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center flex-shrink-0 animate-bounce">
            <Flame className="w-7 h-7 text-amber-300 fill-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-amber-400 text-rkmart-900 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">
                {offer.badge}
              </span>
              {offer.subtitle && <span className="text-xs text-white/80 font-medium">{offer.subtitle}</span>}
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-0.5">
              {offer.title}
            </h2>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="flex items-center gap-2 self-start md:self-auto bg-black/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10">
          <Timer className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
          <span className="text-xs font-bold uppercase tracking-wider text-white/90">
            Ends In:
          </span>
          <div className="flex items-center gap-1 font-mono text-xs sm:text-sm font-black">
            {timeLeft.days > 0 && (
              <>
                <span className="bg-white/20 px-2 py-1 rounded-md text-amber-300">{timeLeft.days}d</span>
                <span>:</span>
              </>
            )}
            <span className="bg-white/20 px-2 py-1 rounded-md text-amber-300">
              {formatNum(timeLeft.hours)}h
            </span>
            <span>:</span>
            <span className="bg-white/20 px-2 py-1 rounded-md text-amber-300">
              {formatNum(timeLeft.minutes)}m
            </span>
            <span>:</span>
            <span className="bg-white/20 px-2 py-1 rounded-md text-amber-300">
              {formatNum(timeLeft.seconds)}s
            </span>
          </div>
        </div>
      </div>

      {/* Grid of Flash Deal items */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
        {flashProducts.slice(0, 8).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default FlashDeals;
