import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, Navigate, Route, Routes, Link } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Package, Tags, Users, Store, Flame, LogOut, BellRing } from 'lucide-react';
import { selectIsAuthenticated, selectCurrentUser, logoutUser } from '../../store/userSlice';
import { useLoginMutation } from '../../store/api/authApi';
import { useGetAdminStatsQuery, apiErrorMessage } from '../../store/api/shopApi';
import { Button, Field, inputClass } from './ui';
import Dashboard from './Dashboard';
import AdminOrders from './AdminOrders';
import AdminProducts from './AdminProducts';
import AdminCategories from './AdminCategories';
import AdminCustomers from './AdminCustomers';
import AdminOffers from './AdminOffers';

function AdminLogin({ notAdmin }) {
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login({ phone, password }).unwrap();
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not sign in.'));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-2xl shadow-lg border border-gray-100 p-6 space-y-4">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-rkmart-700 text-white flex items-center justify-center mb-3"><Store className="w-6 h-6" /></div>
          <h1 className="text-xl font-black text-gray-900">RK Mart Admin</h1>
          <p className="text-xs text-gray-500">Sign in with your admin account</p>
        </div>
        {notAdmin && (
          <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            You're signed in as a customer, which has no admin access.{' '}
            <button type="button" className="underline" onClick={() => dispatch(logoutUser())}>Sign out</button> and use an admin account.
          </p>
        )}
        <Field label="Phone"><input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="username" /></Field>
        <Field label="Password"><input type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></Field>
        {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
        <Button type="submit" variant="primary" disabled={isLoading || !phone || !password} className="w-full py-2.5">
          {isLoading ? 'Signing in...' : 'Sign in'}
        </Button>
        <Link to="/" className="block text-center text-xs text-gray-500 hover:underline">← Back to store</Link>
      </form>
    </div>
  );
}

// Short double beep so the admin notices new orders even when the tab is in the background.
function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.15;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.15);
    });
  } catch { /* audio is optional */ }
}

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/offers', label: 'Offers', icon: Flame },
  { to: '/admin/customers', label: 'Customers', icon: Users },
];

function Shell() {
  const dispatch = useDispatch();
  const { data: stats } = useGetAdminStatsQuery(undefined, { pollingInterval: 8000 });
  const pending = stats?.orders.pending ?? 0;
  const previous = useRef(null);
  const [alert, setAlert] = useState(false);

  useEffect(() => {
    if (stats == null) return;
    if (previous.current !== null && pending > previous.current) {
      beep();
      setAlert(true);
    }
    previous.current = pending;
  }, [pending, stats]);

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <aside className="md:w-60 md:min-h-screen md:sticky md:top-0 md:h-screen bg-gradient-to-b from-gray-900 to-rkmart-950 text-gray-300 flex md:flex-col sticky top-0 z-30">
        <div className="hidden md:flex items-center gap-2.5 px-5 py-6 text-white font-black text-lg"><span className="w-9 h-9 rounded-xl bg-rkaccent flex items-center justify-center"><Store className="w-5 h-5" /></span> RK Mart <span className="text-[10px] font-bold bg-white/10 rounded px-1.5 py-0.5 text-white/70">ADMIN</span></div>
        <nav className="flex md:flex-col flex-1 overflow-x-auto md:overflow-visible p-2 gap-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setAlert(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${isActive ? 'bg-white/15 text-white shadow-inner' : 'hover:bg-white/5'}`
              }
            >
              <Icon className="w-4 h-4" /> {label}
              {label === 'Orders' && pending > 0 && <span className="ml-auto bg-rkaccent text-white text-[10px] font-black rounded-full px-1.5 py-0.5">{pending}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="hidden md:block p-2 border-t border-white/10">
          <Link to="/" className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold hover:bg-white/5"><Store className="w-4 h-4" /> View store</Link>
          <button type="button" onClick={() => dispatch(logoutUser())} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold hover:bg-white/5"><LogOut className="w-4 h-4" /> Sign out</button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-3.5 sm:p-6 lg:p-8 max-w-[1400px]">
        {alert && (
          <div className="mb-4 flex items-center justify-between bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-3 text-sm font-bold">
            <span className="flex items-center gap-2"><BellRing className="w-4 h-4" /> New order received! {pending} waiting for approval.</span>
            <NavLink to="/admin/orders" onClick={() => setAlert(false)} className="underline">Review</NavLink>
          </div>
        )}
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="offers" element={<AdminOffers />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
        <div className="md:hidden mt-8 flex justify-between text-xs">
          <Link to="/" className="font-bold text-rkmart-700">← View store</Link>
          <button type="button" onClick={() => dispatch(logoutUser())} className="font-bold text-rose-600">Sign out</button>
        </div>
      </main>
    </div>
  );
}

export default function AdminApp() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  if (!isAuthenticated) return <AdminLogin />;
  if (user.role !== 'admin') return <AdminLogin notAdmin />;
  return <Shell />;
}
