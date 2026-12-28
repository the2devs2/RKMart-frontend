import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Pencil, Trash2, X, FileSpreadsheet, Loader2 } from 'lucide-react';
import { useGetCategoriesQuery } from '../../store/api/productApi';
import { useGetAdminProductsQuery, useSaveProductMutation, useDeleteProductMutation, apiErrorMessage } from '../../store/api/shopApi';
import { showToast } from '../../store/uiSlice';
import { PLACEHOLDER_IMAGE, formatINR } from '../../utils/catalog';
import { Button, Field, Modal, Spinner, Empty, ImageUpload, inputClass } from './ui';

const blankVariant = () => ({ variant_name: '', price: '', mrp: '', stock_quantity: '0' });

function ProductForm({ product, categories, onClose }) {
  const dispatch = useDispatch();
  const [save, { isLoading }] = useSaveProductMutation();
  const [form, setForm] = useState(() => ({
    name: product?.name || '',
    category_id: product?.category_id ? String(product.category_id) : '',
    image: product?.image || '',
    description: product?.description || '',
    is_featured: Boolean(product?.is_featured),
    is_active: product ? Boolean(product.is_active) : true,
    variants: product?.variants?.length
      ? product.variants.map((v) => ({ id: v.id, variant_name: v.variant_name, price: String(v.price), mrp: v.mrp != null ? String(v.mrp) : '', stock_quantity: String(v.stock_quantity) }))
      : [blankVariant()],
  }));
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setVariant = (i, field) => (e) =>
    setForm((f) => ({ ...f, variants: f.variants.map((v, idx) => (idx === i ? { ...v, [field]: e.target.value } : v)) }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await save({
        id: product?.id,
        name: form.name,
        category_id: form.category_id || null,
        image: form.image,
        description: form.description,
        is_featured: form.is_featured,
        is_active: form.is_active,
        variants: form.variants.map((v) => ({
          id: v.id,
          variant_name: v.variant_name,
          price: v.price,
          mrp: v.mrp === '' ? null : v.mrp,
          stock_quantity: v.stock_quantity === '' ? 0 : Number(v.stock_quantity),
        })),
      }).unwrap();
      dispatch(showToast({ message: product ? 'Product updated' : 'Product added', type: 'success' }));
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <Modal title={product ? 'Edit product' : 'Add product'} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Product name"><input className={inputClass} value={form.name} onChange={set('name')} autoFocus /></Field>
          <Field label="Category">
            <select className={inputClass} value={form.category_id} onChange={set('category_id')}>
              <option value="">— No category —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </div>
        <ImageUpload label="Product photo" value={form.image} onChange={(url) => setForm((f) => ({ ...f, image: url }))} />
        <Field label="Description"><textarea className={inputClass} rows={2} value={form.description} onChange={set('description')} /></Field>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-gray-700">Sizes / packs, prices and stock</span>
            <Button variant="outline" onClick={() => setForm((f) => ({ ...f, variants: [...f.variants, blankVariant()] }))}><Plus className="w-3.5 h-3.5" /> Add size</Button>
          </div>
          <div className="space-y-2">
            <div className="hidden sm:grid grid-cols-[1.4fr_1fr_1fr_1fr_auto] gap-2 text-[11px] font-bold text-gray-400 uppercase px-1">
              <span>Size (e.g. 1 kg)</span><span>Selling price ₹</span><span>MRP ₹ (optional)</span><span>Stock</span><span className="w-8" />
            </div>
            {form.variants.map((v, i) => (
              <div key={v.id || `new-${i}`} className="grid grid-cols-2 sm:grid-cols-[1.4fr_1fr_1fr_1fr_auto] gap-2 items-center">
                <input className={`${inputClass} col-span-2 sm:col-span-1`} placeholder="Size / pack" value={v.variant_name} onChange={setVariant(i, 'variant_name')} />
                <input className={inputClass} type="number" min="0" step="0.01" placeholder="Price" value={v.price} onChange={setVariant(i, 'price')} />
                <input className={inputClass} type="number" min="0" step="0.01" placeholder="MRP" value={v.mrp} onChange={setVariant(i, 'mrp')} />
                <input className={inputClass} type="number" min="0" step="1" placeholder="Stock" value={v.stock_quantity} onChange={setVariant(i, 'stock_quantity')} />
                <button
                  type="button"
                  disabled={form.variants.length === 1}
                  onClick={() => setForm((f) => ({ ...f, variants: f.variants.filter((_, idx) => idx !== i) }))}
                  className="p-2 text-gray-400 hover:text-rose-600 disabled:opacity-30"
                  title="Remove this size"
                ><X className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700"><input type="checkbox" checked={form.is_active} onChange={set('is_active')} /> Visible in store</label>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700"><input type="checkbox" checked={form.is_featured} onChange={set('is_featured')} /> Featured on home page</label>
        </div>

        {error && <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">{error}</p>}
        <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save product'}</Button>
        </div>
      </form>
    </Modal>
  );
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export default function AdminProducts() {
  const dispatch = useDispatch();
  const { data: products = [], isLoading } = useGetAdminProductsQuery();
  const { data: categories = [] } = useGetCategoriesQuery();
  const [remove] = useDeleteProductMutation();
  const [editing, setEditing] = useState(null); // null | {} (new) | product
  const [q, setQ] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const token = useSelector((state) => state.user?.token);
  const [exporting, setExporting] = useState(false);

  // Downloads the whole catalogue (every product and pack size) as an Excel file.
  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch(`${API_BASE}/admin/products/export`, {
        headers: { authorization: `Bearer ${token || localStorage.getItem('rkmart_token')}` },
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rkmart-products-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      dispatch(showToast({ message: 'Products exported to Excel', type: 'success' }));
    } catch (err) {
      dispatch(showToast({ message: err.message || 'Export failed. Please try again.', type: 'error' }));
    } finally {
      setExporting(false);
    }
  };

  const shown = useMemo(
    () =>
      products.filter(
        (p) =>
          (!q || p.name.toLowerCase().includes(q.toLowerCase())) &&
          (!categoryFilter || String(p.category_id) === categoryFilter)
      ),
    [products, q, categoryFilter]
  );

  const handleDelete = async (p) => {
    if (!window.confirm(`Permanently delete "${p.name}"? Past orders keep their history. To just hide it from the store, edit it and untick "Visible in store" instead.`)) return;
    try {
      await remove(p.id).unwrap();
      dispatch(showToast({ message: 'Product deleted', type: 'info' }));
    } catch (err) {
      dispatch(showToast({ message: apiErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black text-gray-900">Products <span className="text-sm font-bold text-gray-400">({products.length})</span></h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} disabled={exporting || products.length === 0}>
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />} Export to Excel
          </Button>
          <Button onClick={() => setEditing({})}><Plus className="w-4 h-4" /> Add product</Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <input className={`${inputClass} max-w-xs`} placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={`${inputClass} max-w-[200px]`} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {isLoading ? <Spinner /> : shown.length === 0 ? <Empty>{products.length ? 'No products match.' : 'No products yet. Add your first product.'}</Empty> : (
        <>
          {/* Phones & small tablets: one card per product */}
          <div className="md:hidden space-y-3">
            {shown.map((p) => (
              <div key={p.id} className={`bg-white rounded-2xl border border-gray-100 p-3.5 ${p.is_active ? '' : 'opacity-60'}`}>
                <div className="flex items-start gap-3">
                  <img src={p.image || PLACEHOLDER_IMAGE} alt="" className="w-16 h-16 object-contain rounded-xl bg-gray-50 border flex-shrink-0" onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 leading-snug">{p.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{p.category || 'No category'}</p>
                    <p className="text-[11px] font-bold mt-1">
                      <span className={p.is_active ? 'text-emerald-600' : 'text-gray-400'}>{p.is_active ? 'Live' : 'Hidden'}</span>
                      {p.is_featured ? <span className="ml-2 text-amber-600">★ Featured</span> : null}
                    </p>
                  </div>
                </div>
                <div className="mt-3 space-y-1">
                  {p.variants.map((v) => (
                    <div key={v.id} className="flex items-center justify-between text-xs bg-gray-50 rounded-lg px-2.5 py-1.5">
                      <span className="font-semibold text-gray-700">{v.variant_name}</span>
                      <span className="text-gray-600">{formatINR(v.price)}</span>
                      <span className={v.stock_quantity === 0 ? 'font-bold text-rose-600' : v.stock_quantity <= 5 ? 'font-bold text-amber-600' : 'text-gray-500'}>
                        {v.stock_quantity === 0 ? 'Out of stock' : `${v.stock_quantity} left`}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setEditing(p)}><Pencil className="w-3.5 h-3.5" /> Edit</Button>
                  <Button variant="danger" onClick={() => handleDelete(p)}><Trash2 className="w-3.5 h-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
          {/* Desktop table */}
        <div className="hidden md:block bg-white rounded-2xl border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr><th className="text-left p-3">Product</th><th className="text-left p-3">Category</th><th className="text-left p-3">Sizes · price · stock</th><th className="text-left p-3">Status</th><th className="p-3" /></tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {shown.map((p) => (
                <tr key={p.id} className={p.is_active ? '' : 'bg-gray-50/70 text-gray-400'}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image || PLACEHOLDER_IMAGE} alt="" className="w-11 h-11 object-contain rounded-lg bg-gray-50 border" onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }} />
                      <span className="font-bold text-gray-900">{p.name}</span>
                    </div>
                  </td>
                  <td className="p-3">{p.category || '—'}</td>
                  <td className="p-3">
                    {p.variants.map((v) => (
                      <div key={v.id} className="text-xs whitespace-nowrap">
                        {v.variant_name} · {formatINR(v.price)} ·{' '}
                        <span className={v.stock_quantity === 0 ? 'font-bold text-rose-600' : v.stock_quantity <= 5 ? 'font-bold text-amber-600' : ''}>
                          {v.stock_quantity === 0 ? 'out of stock' : `${v.stock_quantity} in stock`}
                        </span>
                      </div>
                    ))}
                  </td>
                  <td className="p-3 text-xs font-bold">
                    <span className={p.is_active ? 'text-emerald-600' : 'text-gray-400'}>{p.is_active ? 'Live' : 'Hidden'}</span>
                    {p.is_featured ? <span className="ml-2 text-amber-600">★ Featured</span> : null}
                  </td>
                  <td className="p-3 whitespace-nowrap text-right">
                    <button type="button" onClick={() => setEditing(p)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Edit"><Pencil className="w-4 h-4" /></button>
                    <button type="button" onClick={() => handleDelete(p)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
      {editing && <ProductForm product={editing.id ? editing : null} categories={categories} onClose={() => setEditing(null)} />}
    </div>
  );
}
