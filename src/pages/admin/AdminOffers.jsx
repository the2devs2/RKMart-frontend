import React, { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import {
  useGetAdminOffersQuery,
  useGetAdminProductsQuery,
  useSaveOfferMutation,
  useDeleteOfferMutation,
  apiErrorMessage,
} from '../../store/api/shopApi';
import { showToast } from '../../store/uiSlice';
import { formatDateTime } from '../../utils/catalog';
import { Button, Field, Modal, Spinner, Empty, inputClass } from './ui';

// <input type="datetime-local"> works in the admin's own local time; the server stores real (UTC) instants.
const toLocalInput = (d) => {
  const date = new Date(d);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
const endOfToday = () => {
  const d = new Date();
  d.setHours(23, 59, 0, 0);
  return d;
};

function offerState(o) {
  const now = Date.now();
  if (!o.is_active) return { label: 'Paused', cls: 'bg-gray-100 text-gray-600' };
  if (new Date(o.ends_at) <= now) return { label: 'Ended', cls: 'bg-gray-100 text-gray-500' };
  if (new Date(o.starts_at) > now) return { label: 'Scheduled', cls: 'bg-blue-50 text-blue-700' };
  return { label: 'Live now', cls: 'bg-emerald-50 text-emerald-700' };
}

function OfferForm({ offer, onClose }) {
  const dispatch = useDispatch();
  const [save, { isLoading }] = useSaveOfferMutation();
  const { data: products = [] } = useGetAdminProductsQuery();
  const [title, setTitle] = useState(offer?.title || 'Flash Deals & Mega Savings');
  const [badge, setBadge] = useState(offer?.badge ?? "TODAY'S SPECIAL");
  const [subtitle, setSubtitle] = useState(offer?.subtitle || 'Limited Quantity');
  const [startsAt, setStartsAt] = useState(toLocalInput(offer?.starts_at || new Date()));
  const [endsAt, setEndsAt] = useState(toLocalInput(offer?.ends_at || endOfToday()));
  const [isActive, setIsActive] = useState(offer ? !!offer.is_active : true);
  const [picked, setPicked] = useState(new Set(offer?.product_ids || []));
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const shown = useMemo(
    () => products.filter((p) => p.is_active !== 0 && p.name.toLowerCase().includes(q.trim().toLowerCase())),
    [products, q]
  );
  const toggle = (id) => setPicked((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return setError('Please choose a start and an end date/time.');
    if (end <= start) return setError('The end time must be after the start time.');
    try {
      await save({
        id: offer?.id,
        title, badge, subtitle,
        starts_at: start.toISOString(),
        ends_at: end.toISOString(),
        is_active: isActive,
        product_ids: [...picked],
      }).unwrap();
      dispatch(showToast({ message: offer ? 'Offer updated' : 'Offer created', type: 'success' }));
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <Modal title={offer ? 'Edit offer' : 'Add offer'} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Offer title"><input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} autoFocus /></Field>
          <Field label="Badge" hint="Small yellow label, e.g. WEEKEND SALE"><input className={inputClass} value={badge} onChange={(e) => setBadge(e.target.value)} maxLength={30} /></Field>
          <Field label="Sub-text"><input className={inputClass} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={60} /></Field>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 sm:mt-6">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="w-4 h-4 accent-rkmart-700" />
            Active (untick to pause without deleting)
          </label>
          <Field label="Starts"><input type="datetime-local" className={inputClass} value={startsAt} onChange={(e) => setStartsAt(e.target.value)} /></Field>
          <Field label="Ends" hint="The storefront countdown runs to this time."><input type="datetime-local" className={inputClass} value={endsAt} onChange={(e) => setEndsAt(e.target.value)} /></Field>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold text-gray-700">Products in this offer ({picked.size} selected)</span>
            {picked.size > 0 && <button type="button" className="text-xs text-rose-600 font-semibold" onClick={() => setPicked(new Set())}>Clear</button>}
          </div>
          <p className="text-[11px] text-gray-400 mb-2">Leave empty to automatically show every product that has a discount.</p>
          <div className="relative mb-2">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input className={`${inputClass} pl-9`} placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="max-h-56 overflow-y-auto border border-gray-100 rounded-xl divide-y divide-gray-50">
            {shown.length === 0 ? <p className="p-3 text-xs text-gray-400">No products found.</p> : shown.map((p) => (
              <label key={p.id} className="flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
                <input type="checkbox" checked={picked.has(p.id)} onChange={() => toggle(p.id)} className="w-4 h-4 accent-rkmart-700" />
                <span className="flex-1 min-w-0 truncate">{p.name}</span>
                <span className="text-[11px] text-gray-400 whitespace-nowrap">{p.category_name}</span>
              </label>
            ))}
          </div>
        </div>

        {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isLoading || !title.trim()}>{isLoading ? 'Saving...' : 'Save offer'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminOffers() {
  const dispatch = useDispatch();
  const { data: offers = [], isLoading } = useGetAdminOffersQuery(undefined, { pollingInterval: 30000 });
  const [remove] = useDeleteOfferMutation();
  const [editing, setEditing] = useState(null);

  const handleDelete = async (o) => {
    if (!window.confirm(`Delete offer "${o.title}"?`)) return;
    try {
      await remove(o.id).unwrap();
      dispatch(showToast({ message: 'Offer deleted', type: 'info' }));
    } catch (err) {
      dispatch(showToast({ message: apiErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Offers</h1>
          <p className="text-xs text-gray-500">The offer that is live right now appears as the Flash Deals banner on the shop's home page. With no live offer, the banner is hidden.</p>
        </div>
        <Button onClick={() => setEditing({})}><Plus className="w-4 h-4" /> Add offer</Button>
      </div>
      {isLoading ? <Spinner /> : offers.length === 0 ? <Empty>No offers yet. Add one to show the Flash Deals banner.</Empty> : (
        <div className="grid lg:grid-cols-2 gap-3">
          {offers.map((o) => {
            const st = offerState(o);
            return (
              <div key={o.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-gray-900 truncate">{o.title}</p>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${st.cls}`}>{st.label}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{formatDateTime(o.starts_at)} → {formatDateTime(o.ends_at)}</p>
                  <p className="text-xs text-gray-500">{o.product_ids.length ? `${o.product_ids.length} chosen product(s)` : 'All discounted products'}</p>
                </div>
                <button type="button" onClick={() => setEditing(o)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Edit"><Pencil className="w-4 h-4" /></button>
                <button type="button" onClick={() => handleDelete(o)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
              </div>
            );
          })}
        </div>
      )}
      {editing && <OfferForm offer={editing.id ? editing : null} onClose={() => setEditing(null)} />}
    </div>
  );
}
