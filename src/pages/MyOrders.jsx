import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Package, Loader2 } from 'lucide-react';
import { selectIsAuthenticated } from '../store/userSlice';
import { openLoginModal, showToast } from '../store/uiSlice';
import { useGetMyOrdersQuery, useCancelMyOrderMutation, apiErrorMessage } from '../store/api/shopApi';
import OrderTracker, { EtaCountdown } from '../components/OrderTracker';
import { ORDER_STATUS, formatINR, formatDateTime } from '../utils/catalog';

function OrderCard({ order }) {
  const dispatch = useDispatch();
  const [cancel, { isLoading }] = useCancelMyOrderMutation();
  const status = ORDER_STATUS[order.status];
  const [address] = String(order.shipping_address).split(' | Phone:');

  const handleCancel = async () => {
    if (!window.confirm(`Cancel order #${order.id}?`)) return;
    try {
      await cancel(order.id).unwrap();
      dispatch(showToast({ message: 'Order cancelled', type: 'info' }));
    } catch (err) {
      dispatch(showToast({ message: apiErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <article className="bg-white rounded-3xl border border-gray-100 shadow-sm p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="font-black text-gray-900">Order #{order.id}</h3>
          <p className="text-xs text-gray-500">Placed {formatDateTime(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <EtaCountdown order={order} />
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${status.color}`}>{status.label}</span>
        </div>
      </div>

      <OrderTracker status={order.status} />

      {order.status === 'rejected' && (
        <p className="mt-3 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-100 rounded-xl px-3 py-2">
          The store could not accept this order{order.admin_note ? `: ${order.admin_note}` : '.'} Nothing was charged.
        </p>
      )}

      <ul className="mt-4 divide-y divide-gray-50 text-sm">
        {order.items.map((item) => (
          <li key={`${item.variant_id}`} className="flex justify-between py-1.5">
            <span className="text-gray-700">
              {item.product_name_snapshot} <span className="text-gray-400">({item.variant_name_snapshot}) × {item.quantity}</span>
            </span>
            <span className="font-semibold text-gray-900">{formatINR(item.price_snapshot * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-600 space-y-1">
        <div className="flex justify-between"><span>Items</span><span>{formatINR(order.subtotal)}</span></div>
        <div className="flex justify-between"><span>Delivery</span><span>{order.delivery_fee > 0 ? formatINR(order.delivery_fee) : 'FREE'}</span></div>
        <div className="flex justify-between"><span>Handling</span><span>{formatINR(order.handling_fee)}</span></div>
        {order.discount > 0 && (
          <div className="flex justify-between text-emerald-700 font-semibold"><span>Coupon {order.coupon_code}</span><span>-{formatINR(order.discount)}</span></div>
        )}
        <div className="flex justify-between text-sm font-black text-gray-900 pt-1">
          <span>Total (Cash on Delivery)</span><span>{formatINR(order.total_amount)}</span>
        </div>
      </div>

      <p className="mt-3 text-xs text-gray-500"><span className="font-bold text-gray-700">Deliver to:</span> {address}</p>

      {order.status === 'pending' && (
        <button
          type="button"
          onClick={handleCancel}
          disabled={isLoading}
          className="mt-3 text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-50 rounded-xl px-4 py-2 disabled:opacity-60"
        >
          {isLoading ? 'Cancelling...' : 'Cancel order'}
        </button>
      )}
    </article>
  );
}

export default function MyOrders() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  // Poll so status changes made by the admin show up without a refresh.
  const { data: orders = [], isLoading, isError } = useGetMyOrdersQuery(undefined, {
    skip: !isAuthenticated,
    pollingInterval: 10000,
    refetchOnMountOrArgChange: true,
  });

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <h1 className="text-xl font-black text-gray-900 mb-2">Sign in to see your orders</h1>
        <button type="button" onClick={() => dispatch(openLoginModal())} className="bg-rkmart-700 hover:bg-rkmart-800 text-white font-bold px-6 py-2.5 rounded-xl">
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
      <h1 className="text-2xl font-black text-gray-900">My Orders</h1>
      {isLoading && <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-rkmart-700" /></div>}
      {isError && <p className="text-sm text-rose-600">Could not load your orders. Retrying...</p>}
      {!isLoading && !isError && orders.length === 0 && (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-gray-200">
          <Package className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-500 mb-4">You haven't placed any orders yet.</p>
          <button type="button" onClick={() => navigate('/')} className="bg-rkmart-700 text-white font-bold px-6 py-2.5 rounded-xl">Start shopping</button>
        </div>
      )}
      {orders.map((order) => <OrderCard key={order.id} order={order} />)}
    </div>
  );
}
