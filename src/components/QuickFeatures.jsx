import React from 'react';
import { Zap, Tag, ShieldCheck, RefreshCw } from 'lucide-react';

const QuickFeatures = () => {
  const features = [
    {
      icon: Zap,
      title: "10-15 Min Delivery",
      desc: "Superfast doorstep delivery across town",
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
      icon: ShieldCheck,
      title: "100% Genuine Quality",
      desc: "Directly sourced from trusted brands",
      color: "text-emerald-500",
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {features.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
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
