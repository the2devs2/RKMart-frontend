import React, { useState, useEffect } from 'react';
import { Sparkles, Timer, Flame, ChevronRight } from 'lucide-react';
import { PRODUCTS } from '../data/mockData';
import ProductCard from './ProductCard';

const FlashDeals = () => {
  const flashProducts = PRODUCTS.filter((p) => p.isFlashDeal || p.discount?.includes('2'));

  // Live countdown timer state
  const [timeLeft, setTimeLeft] = useState({
    hours: 5,
    minutes: 42,
    seconds: 19,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: 59, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 6, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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
                TODAY'S SPECIAL
              </span>
              <span className="text-xs text-white/80 font-medium">Limited Quantity</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-0.5">
              Flash Deals & Mega Savings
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
        {flashProducts.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default FlashDeals;
