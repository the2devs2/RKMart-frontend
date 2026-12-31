import React from 'react';
import { useSelector } from 'react-redux';
import { Zap, Tag, Truck, RefreshCw } from 'lucide-react';
import { selectFreeDeliveryThreshold } from '../store/cartSlice';

const QuickFeatures = () => {
  const freeDeliveryThreshold = useSelector(selectFreeDeliveryThreshold);
  const features = [
    {
      icon: Zap,
      title: "30 Min Delivery",
      desc: "Doorstep delivery within 30 minutes of approval",
      color: "text-amber-500",
      bg: "bg-amber-50",
    },
    {
      icon: Tag,
      title: "Best Market Prices",
      desc: "Daily massive discounts & deals",
      color: "text-rose-500",
      bg: "bg-rose-50",
    },
    {
      icon: Truck,
      title: "Free Delivery",
      desc: `On all orders of ₹${freeDeliveryThreshold} & above`,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      icon: RefreshCw,
      title: "Hassle-Free Returns",
      desc: "Instant doorstep replacement & refunds",
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex lg:grid lg:grid-cols-4 gap-3 sm:gap-4 overflow-x-auto no-scrollbar snap-x -mx-4 px-4 lg:mx-0 lg:px-0 pb-1">
        {features.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="snap-start min-w-[250px] sm:min-w-[280px] lg:min-w-0 flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl bg-white/90 border border-rkgreen-100/60 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl ${item.bg} ${item.color} flex items-center justify-center flex-shrink-0`}>
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-gray-900 leading-snug">
                  {item.title}
                </h4>
                <p className="text-[11px] sm:text-xs text-gray-500 font-medium leading-tight mt-0.5">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default QuickFeatures;
