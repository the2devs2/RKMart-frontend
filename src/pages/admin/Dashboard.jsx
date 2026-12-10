import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, PackageCheck, Truck, AlarmClock, ShoppingBag, Wallet, CheckCircle2, TrendingUp, Package, EyeOff, AlertTriangle, Users } from 'lucide-react';
import { useGetAdminStatsQuery } from '../../store/api/shopApi';
import { formatINR } from '../../utils/catalog';
import { Spinner } from './ui';

const TONES = {
  amber: 'bg-amber-50 text-amber-600',
  blue: 'bg-blue-50 text-blue-600',
  indigo: 'bg-indigo-50 text-indigo-600',
  rose: 'bg-rose-50 text-rose-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  gray: 'bg-gray-100 text-gray-600',
  brand: 'bg-rkmart-50 text-rkmart-700',
};

function Stat({ label, value, icon: Icon, tone = 'gray', alert, to }) {
  const body = (
    <div className={`bg-white rounded-2xl border p-4 h-full transition-all hover:shadow-card hover:-translate-y-0.5 ${alert ? 'border-rose-200 ring-2 ring-rose-100' : 'border-gray-100'}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider leading-tight">{label}</p>
        <span className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${TONES[tone]}`}><Icon className="w-[18px] h-[18px]" /></span>
      </div>
      <p className="text-2xl sm:text-3xl font-black mt-2 text-gray-900 tabular-nums">{value}</p>
    </div>
  );
  return to ? <Link to={to} className="block h-full">{body}</Link> : body;
}

export default function Dashboard() {
  const { data, isLoading } = useGetAdminStatsQuery(undefined, { pollingInterval: 8000 });
  if (isLoading || !data) return <Spinner />;
  const { orders, products, low_stock: lowStock, customers } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Live view of your shop — refreshes every few seconds.</p>
      </div>

      <section>
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Needs your attention</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Waiting for approval" value={orders.pending} icon={Clock} tone="amber" alert={orders.pending > 0} to="/admin/orders" />
          <Stat label="Being packed" value={orders.approved} icon={PackageCheck} tone="blue" to="/admin/orders" />
          <Stat label="Out for delivery" value={orders.out_for_delivery} icon={Truck} tone="indigo" to="/admin/orders" />
          <Stat label="Past 30-min promise" value={orders.overdue} icon={AlarmClock} tone="rose" alert={orders.overdue > 0} to="/admin/orders" />
        </div>
      </section>

      <section>
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Sales</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Orders today" value={orders.today_orders} icon={ShoppingBag} tone="brand" />
          <Stat label="Delivered revenue today" value={formatINR(orders.today_revenue)} icon={Wallet} tone="emerald" />
          <Stat label="Orders delivered (all time)" value={orders.delivered} icon={CheckCircle2} tone="emerald" />
          <Stat label="Delivered revenue (all time)" value={formatINR(orders.total_revenue)} icon={TrendingUp} tone="emerald" />
        </div>
      </section>

      <section>
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Store</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Products" value={products.total} icon={Package} tone="brand" to="/admin/products" />
          <Stat label="Hidden products" value={products.inactive} icon={EyeOff} tone="gray" to="/admin/products" />
          <Stat label="Low stock sizes (≤5)" value={lowStock} icon={AlertTriangle} tone="amber" alert={lowStock > 0} to="/admin/products" />
          <Stat label="Customers" value={customers} icon={Users} tone="blue" to="/admin/customers" />
        </div>
      </section>
    </div>
  );
}
