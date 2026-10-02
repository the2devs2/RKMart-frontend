import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  ArrowRight,
  Heart
} from 'lucide-react';
import { STORE_INFO, CATEGORIES } from '../data/mockData';
import { setSelectedCategory } from '../store/productsSlice';
import { showToast } from '../store/uiSlice';

const Footer = () => {
  const dispatch = useDispatch();
  const [emailInput, setEmailInput] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (emailInput) {
      dispatch(showToast({ message: 'Subscribed for weekly RK Mart deals! 💌', type: 'success' }));
      setEmailInput('');
    }
  };

  const handleCategoryClick = (slug) => {
    dispatch(setSelectedCategory(slug));
    const elem = document.getElementById('products-section');
    if (elem) elem.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-gray-900 text-gray-300 pt-12 pb-24 md:pb-12 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4">
        {/* Newsletter & App Download Strip */}
        <div className="bg-gradient-to-r from-rkmart-700 to-rose-900 rounded-3xl p-6 sm:p-8 mb-12 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-md">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Never Miss A Flash Deal
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
              Get ₹100 OFF on your first grocery delivery
            </h3>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              Subscribe with your email for exclusive grocery coupons & fresh arrival alerts.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md w-full">
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Enter your email address"
              required
              className="flex-1 py-3 px-4 bg-white/10 border border-white/20 text-white placeholder-white/60 text-xs sm:text-sm rounded-xl focus:outline-none focus:bg-white focus:text-gray-900 focus:placeholder-gray-400"
            />
            <button
              type="submit"
              className="bg-white hover:bg-gray-100 text-rkmart-700 font-bold px-5 py-3 rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <span>Subscribe</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* 4-Column Footer Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-gray-800 text-xs">
          {/* Col 1: Brand & Contact */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center">
                <img 
                  src={STORE_INFO.logo} 
                  alt="RK Smart Store" 
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              <div>
                <span className="text-lg font-black tracking-tight text-white">
                  RK<span className="text-rkaccent">MART</span>
                </span>
                <span className="block text-[11px] text-gray-400 font-medium">
                  Smart Grocery Store
                </span>
              </div>
            </div>

            <p className="text-gray-400 leading-relaxed">
              Buy from your own store RK Mega Mart. Dedicated to delivering fresh staples, packaged snacks, baby care, and daily home essentials in 10-15 minutes.
            </p>

            <div className="space-y-2 pt-1 text-gray-300 font-medium">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-rkaccent flex-shrink-0" />
                <a href={`tel:${STORE_INFO.phone}`} className="hover:text-white">
                  {STORE_INFO.phone} / {STORE_INFO.altPhone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-rkaccent flex-shrink-0" />
                <a href={`mailto:${STORE_INFO.email}`} className="hover:text-white truncate">
                  {STORE_INFO.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-rkaccent flex-shrink-0" />
                <span>Store Hours: 7:00 AM – 11:00 PM (All 7 Days)</span>
              </div>
            </div>
          </div>

          {/* Col 2: Categories */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Grocery Categories
            </h4>
            <ul className="space-y-2 text-gray-400 font-medium">
              {CATEGORIES.slice(0, 7).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(cat.slug)}
                    className="hover:text-white hover:underline transition-colors"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: More Categories */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              More Essentials
            </h4>
            <ul className="space-y-2 text-gray-400 font-medium">
              {CATEGORIES.slice(7).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(cat.slug)}
                    className="hover:text-white hover:underline transition-colors"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('all')}
                  className="text-amber-400 hover:text-amber-300 font-bold"
                >
                  ⚡ View Today's Hot Deals
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Customer Care & Policies */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Customer Support
            </h4>
            <ul className="space-y-2 text-gray-400 font-medium">
              <li><a href="#" className="hover:text-white">About RK Mega Mart</a></li>
              <li><a href="#" className="hover:text-white">Terms & Conditions</a></li>
              <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white">Return & Refund Policy</a></li>
              <li><a href="#" className="hover:text-white">Shipping & Delivery Policy</a></li>
              <li><a href="#" className="hover:text-white">Contact Us</a></li>
              <li><a href="#" className="hover:text-white">Track Order</a></li>
            </ul>

            <div className="pt-4">
              <span className="text-[11px] uppercase tracking-wider text-gray-400 font-bold block mb-2">
                Payment Methods Supported
              </span>
              <div className="flex flex-wrap gap-1.5 text-[10px] font-bold text-gray-300">
                <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700">UPI / QR</span>
                <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700">Google Pay</span>
                <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700">PhonePe</span>
                <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700">Cards</span>
                <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700">Cash on Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-3">
          <p>© 2026 RK Smart Store (RK Mega Mart). All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Built with React + Tailwind CSS</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
