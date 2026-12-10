import React, { useEffect, useState } from 'react';
import { Check, Clock } from 'lucide-react';
import { ORDER_STATUS } from '../utils/catalog';

const STEPS = ['Placed', 'Approved', 'Out for delivery', 'Delivered'];

export const useNow = (intervalMs = 1000) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
};

// Minutes:seconds left until the 30-minute promise, or how late the order is.
export function EtaCountdown({ order }) {
  const now = useNow();
  if (!['pending', 'approved', 'out_for_delivery'].includes(order.status)) return null;
  const diff = new Date(order.eta_at).getTime() - now;
  const abs = Math.abs(diff);
  const text = `${Math.floor(abs / 60000)}:${String(Math.floor((abs % 60000) / 1000)).padStart(2, '0')}`;
  return diff >= 0 ? (
    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
      <Clock className="w-3.5 h-3.5" /> Arriving in {text}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
      <Clock className="w-3.5 h-3.5" /> Running {text} late
    </span>
  );
}

export default function OrderTracker({ status }) {
  const step = ORDER_STATUS[status]?.step ?? -1;
  if (step < 0) return null;
  return (
    <ol className="flex items-center w-full">
      {STEPS.map((label, i) => {
        const done = i <= step;
        return (
          <li key={label} className={`flex items-center ${i < STEPS.length - 1 ? 'flex-1' : ''}`}>
            <div className="flex flex-col items-center gap-1">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-white ${
                  done ? 'bg-emerald-600' : 'bg-gray-200'
                }`}
              >
                {done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </span>
              <span className={`text-[10px] font-bold text-center leading-tight ${done ? 'text-gray-800' : 'text-gray-400'}`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && <span className={`flex-1 h-0.5 mx-1 mb-4 ${i < step ? 'bg-emerald-600' : 'bg-gray-200'}`} />}
          </li>
        );
      })}
    </ol>
  );
}
