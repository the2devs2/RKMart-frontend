import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Phone, MapPin } from 'lucide-react';
import { useGetAdminOrdersQuery, useUpdateOrderStatusMutation, apiErrorMessage } from '../../store/api/shopApi';
import { showToast } from '../../store/uiSlice';
import { EtaCountdown } from '../../components/OrderTracker';
import { ORDER_STATUS, formatINR, formatDateTime } from '../../utils/catalog';
import { Button, Spinner, Empty, Pagination, inputClass } from './ui';

const FILTERS = [
  ['', 'All'],
  ['pending', 'Pending'],
  ['approved', 'Approved'],
  ['out_for_delivery', 'Out for delivery'],
  ['delivered', 'Delivered'],
  ['rejected', 'Rejected'],
  ['cancelled', 'Cancelled'],
];

function OrderRow({ order }) {
  const dispatch = useDispatch();
  const [update, { isLoading }] = useUpdateOrderStatusMutation();
  const status = ORDER_STATUS[order.status];
  const [address, phoneFromAddress] = String(order.shipping_address).split(' | Phone:');
  const phone = order.phone || phoneFromAddress?.trim();

  const move = async (next, note) => {
    try {
      await update({ id: order.id, status: next, note }).unwrap();
      dispatch(showToast({ message: `Order #${order.id}: ${ORDER_STATUS[next].label}`, type: 'success' }));
    } catch (err) {
      dispatch(showToast({ message: apiErrorMessage(err), type: 'error' }));
    }
  };

  const reject = () => {
    const note = window.prompt(`Reject order #${order.id}? Optionally tell the customer why (stock will be restored):`, '');
    if (note === null) return; // cancelled the prompt
    move('rejected', note.trim() || undefined);
  };

  return (
    <article className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-black text-gray-900">Order #{order.id}</h3>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${status.color}`}>{status.label}</span>
            <EtaCountdown order={order} />
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {formatDateTime(order.created_at)} · due by {formatDateTime(order.eta_at)}
          </p>
        </div>
        <p className="text-lg font-black text-gray-900">{formatINR(order.total_amount)} <span className="text-[11px] font-bold text-gray-400">COD</span></p>
      </div>

      <div className="mt-3 grid sm:grid-cols-2 gap-3 text-xs text-gray-700">
        <div className="space-y-1">
          <p className="font-bold text-gray-900">{order.user_name || 'Customer'}</p>
          {phone && (
            <a href={`tel:${phone}`} className="flex items-center gap-1.5 text-rkmart-700 font-semibold"><Phone className="w-3.5 h-3.5" /> {phone}</a>
          )}
          <p className="flex items-start gap-1.5"><MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-gray-400" /> {address}</p>
        </div>
        <ul className="divide-y divide-gray-50">
          {order.items.map((item) => (
            <li key={item.variant_id} className="flex justify-between py-1">
              <span>{item.product_name_snapshot} <span className="text-gray-400">({item.variant_name_snapshot}) × {item.quantity}</span></span>
              <span className="font-semibold">{formatINR(item.price_snapshot * item.quantity)}</span>
            </li>
          ))}
          <li className="flex justify-between py-1 text-gray-500">
            <span>Delivery {order.delivery_fee > 0 ? formatINR(order.delivery_fee) : 'free'} · handling {formatINR(order.handling_fee)}{order.discount > 0 ? ` · coupon ${order.coupon_code} -${formatINR(order.discount)}` : ''}</span>
          </li>
        </ul>
      </div>

      {order.admin_note && <p className="mt-2 text-xs text-gray-500">Note: {order.admin_note}</p>}

      {['pending', 'approved', 'out_for_delivery'].includes(order.status) && (
        <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap gap-2">
          {order.status === 'pending' && <Button variant="success" disabled={isLoading} onClick={() => move('approved')}>Approve order</Button>}
          {order.status === 'approved' && <Button variant="dark" disabled={isLoading} onClick={() => move('out_for_delivery')}>Send out for delivery</Button>}
          {order.status === 'out_for_delivery' && <Button variant="success" disabled={isLoading} onClick={() => move('delivered')}>Mark delivered</Button>}
          {['pending', 'approved'].includes(order.status) && <Button variant="danger" disabled={isLoading} onClick={reject}>Reject</Button>}
        </div>
      )}
    </article>
  );
}

export default function AdminOrders() {
  const [status, setStatus] = useState('pending');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { data, currentData, isLoading, isFetching } = useGetAdminOrdersQuery(
    { status, q: q.trim(), page, limit },
    { pollingInterval: 8000, refetchOnMountOrArgChange: true }
  );
  const orders = data?.orders || [];
  const counts = data?.counts || {};

  // A new filter or search starts again from page 1.
  useEffect(() => { setPage(1); }, [status, q, limit]);
  // If orders moved on (e.g. the last one on this page was approved) the server returns the last valid page; follow it.
  // (currentData is only the answer for the page just asked for, so a slow reply for the previous page cannot undo a click.)
  useEffect(() => { if (currentData && currentData.page !== page) setPage(currentData.page); }, [currentData, page]);

  const changePage = (n) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black text-gray-900">Orders</h1>
        <input className={`${inputClass} max-w-xs`} placeholder="Search order #, phone or name" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {FILTERS.map(([value, label]) => {
          const n = counts[value || 'all'];
          return (
            <button
              key={value}
              type="button"
              onClick={() => setStatus(value)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border ${status === value ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
            >
              {label}{n !== undefined && <span className={`ml-1.5 ${status === value ? 'text-white/70' : 'text-gray-400'}`}>{n}</span>}
            </button>
          );
        })}
      </div>
      {isLoading ? <Spinner /> : orders.length === 0 ? <Empty>No orders here.</Empty> : (
        <div className={`space-y-4 transition-opacity ${isFetching && data?.page !== page ? 'opacity-60' : ''}`}>
          {orders.map((o) => <OrderRow key={o.id} order={o} />)}
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} total={data.total} limit={limit} onPage={changePage} onLimit={setLimit} noun="orders" />}
    </div>
  );
}
