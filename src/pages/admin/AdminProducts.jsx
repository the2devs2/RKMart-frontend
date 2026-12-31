import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Pencil, Trash2, X, FileSpreadsheet, Loader2, Upload, Download, CheckCircle2, AlertTriangle, Images } from 'lucide-react';
import { useGetCategoriesQuery, productApi } from '../../store/api/productApi';
import { shopApi, useGetAdminProductsQuery, useSaveProductMutation, useDeleteProductMutation, apiErrorMessage } from '../../store/api/shopApi';
import { showToast } from '../../store/uiSlice';
import { PLACEHOLDER_IMAGE, formatINR } from '../../utils/catalog';
import { Button, Field, Modal, Spinner, Empty, ImageUpload, Pagination, inputClass } from './ui';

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


function authHeader(token) {
  return { authorization: `Bearer ${token || localStorage.getItem('rkmart_token')}` };
}

async function downloadFile(path, filename, token) {
  const res = await fetch(`${API_BASE}${path}`, { headers: authHeader(token) });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Download failed');
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Upload an Excel sheet -> check it (dry run) -> confirm to import.
function ImportModal({ token, onClose }) {
  const dispatch = useDispatch();
  const inputRef = React.useRef(null);
  const [file, setFile] = useState(null);
  const [report, setReport] = useState(null); // result of the check
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  const send = async (f, dryRun) => {
    const body = new FormData();
    body.append('file', f);
    const res = await fetch(`${API_BASE}/admin/products/import${dryRun ? '?dry_run=1' : ''}`, { method: 'POST', headers: authHeader(token), body });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Import failed. Please try again.');
    return data;
  };

  const choose = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setError(''); setReport(null); setDone(null); setFile(f);
    if (!/\.xlsx$/i.test(f.name)) return setError('Please choose an Excel .xlsx file.');
    setBusy(true);
    try { setReport(await send(f, true)); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const confirm = async () => {
    setBusy(true); setError('');
    try {
      const result = await send(file, false);
      setDone(result);
      dispatch(shopApi.util.invalidateTags(['AdminProducts', 'Stats']));
      dispatch(productApi.util.invalidateTags(['Search', 'Product', 'Category']));
      dispatch(showToast({ message: 'Products imported', type: 'success' }));
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const getTemplate = async () => {
    try { await downloadFile('/admin/products/import-template', 'rkmart-product-import-template.xlsx', token); }
    catch (err) { setError(err.message); }
  };

  const importable = report ? report.products_to_create + report.products_to_update : 0;
  const view = done || report;

  return (
    <Modal title="Import products from Excel" onClose={onClose} wide>
      <div className="space-y-4">
        {!done && (
          <>
            <p className="text-sm text-gray-600">Upload an Excel sheet with one row per product pack size. New products are added; products that already exist (same Product ID or exact name) are updated. Product photos: upload them first in the <b>Image library</b>, then put each photo's file name in the sheet.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={getTemplate}><Download className="w-4 h-4" /> Download template</Button>
              <input ref={inputRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="hidden" onChange={choose} />
              <Button onClick={() => inputRef.current?.click()} disabled={busy}><Upload className="w-4 h-4" /> {file ? 'Choose a different file' : 'Choose Excel file'}</Button>
              {file && <span className="self-center text-xs text-gray-500 truncate max-w-[220px]">{file.name}</span>}
            </div>
          </>
        )}
        {busy && <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="w-4 h-4 animate-spin" /> {report ? 'Importing...' : 'Checking your file...'}</p>}
        {error && <p className="text-sm font-semibold text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">{error}</p>}

        {view && (
          <div className="space-y-3">
            <div className={`rounded-xl border px-4 py-3 text-sm ${done ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-gray-50 border-gray-200 text-gray-800'}`}>
              <p className="font-black flex items-center gap-2">{done ? <><CheckCircle2 className="w-4 h-4" /> Import complete</> : 'Ready to import'}</p>
              <ul className="mt-1 space-y-0.5">
                <li>{view.products_to_create} new product(s), {view.products_to_update} product(s) updated</li>
                <li>{view.variants_to_create} new pack size(s), {view.variants_to_update} pack size(s) updated</li>
                {view.categories_to_create.length > 0 && <li>New categories: {view.categories_to_create.join(', ')}</li>}
                {view.products_skipped > 0 && <li className="font-bold text-amber-800">{view.products_skipped} product(s) skipped because of errors below</li>}
              </ul>
            </div>
            {view.error_count > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                <p className="font-black flex items-center gap-1.5 mb-1"><AlertTriangle className="w-4 h-4" /> {view.error_count} problem(s) found - fix them in Excel and re-upload to include those products</p>
                <ul className="max-h-40 overflow-y-auto space-y-0.5">
                  {view.errors.map((e, i) => <li key={i}><b>Row {e.row}:</b> {e.message}</li>)}
                </ul>
              </div>
            )}
            {!done && view.preview.length > 0 && (
              <div className="max-h-44 overflow-y-auto border border-gray-100 rounded-xl divide-y divide-gray-50 text-xs">
                {view.preview.map((p, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-1.5">
                    <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${p.action === 'create' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>{p.action === 'create' ? 'New' : 'Update'}</span>
                    <span className="flex-1 truncate font-semibold text-gray-800">{p.name}</span>
                    <span className="text-gray-400">{p.variants} size(s)</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>{done ? 'Close' : 'Cancel'}</Button>
          {!done && <Button disabled={busy || importable === 0} onClick={confirm}>Import {importable > 0 ? `${importable} product(s)` : ''}</Button>}
        </div>
      </div>
    </Modal>
  );
}

// Photos kept on the server under their own file names; the Excel import refers to them by name.
function ImageLibraryModal({ token, onClose }) {
  const dispatch = useDispatch();
  const inputRef = React.useRef(null);
  const [files, setFiles] = useState(null); // null = loading
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null); // { type, text }
  const [q, setQ] = useState('');
  const [unusedOnly, setUnusedOnly] = useState(false);

  const load = React.useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/images`, { headers: authHeader(token) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setFiles(data);
    } catch (err) {
      setFiles([]);
      setMessage({ type: 'error', text: err.message || 'Could not load images.' });
    }
  }, [token]);
  React.useEffect(() => { load(); }, [load]);

  const upload = async (e) => {
    const picked = [...(e.target.files || [])];
    e.target.value = '';
    if (!picked.length) return;
    setBusy(true); setMessage(null);
    const body = new FormData();
    picked.forEach((f) => body.append('images', f));
    try {
      const res = await fetch(`${API_BASE}/admin/images`, { method: 'POST', headers: authHeader(token), body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok && !data.rejected) throw new Error(data.message || 'Upload failed.');
      const parts = [];
      if (data.saved?.length) parts.push(`${data.saved.length} image(s) uploaded${data.saved.some((x) => x.replaced) ? ` (${data.saved.filter((x) => x.replaced).length} replaced an image with the same name)` : ''}`);
      if (data.rejected?.length) parts.push(`${data.rejected.length} skipped: ${data.rejected.map((r) => `${r.name} (${r.reason})`).join('; ')}`);
      setMessage({ type: data.saved?.length ? 'success' : 'error', text: parts.join('. ') });
      await load();
      dispatch(productApi.util.invalidateTags(['Search', 'Product']));
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally { setBusy(false); }
  };

  const refreshShop = () => {
    dispatch(productApi.util.invalidateTags(['Search', 'Product', 'Category']));
    dispatch(shopApi.util.invalidateTags(['AdminProducts']));
  };

  const remove = async (f) => {
    const note = f.used_by > 0
      ? `It is currently used by ${f.used_by} product/category item(s), which will lose their photo.`
      : 'No product uses it.';
    if (!window.confirm(`Permanently delete "${f.name}" from the server? ${note}`)) return;
    try {
      const res = await fetch(`${API_BASE}/admin/images?url=${encodeURIComponent(f.url)}`, { method: 'DELETE', headers: authHeader(token) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Delete failed');
      await load();
      refreshShop();
    } catch (err) { setMessage({ type: 'error', text: err.message }); }
  };

  const unused = (files || []).filter((f) => f.used_by === 0);
  const unusedBytes = unused.reduce((n, f) => n + f.size, 0);
  const totalBytes = (files || []).reduce((n, f) => n + f.size, 0);
  const fmtSize = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

  const removeUnused = async () => {
    if (!window.confirm(`Delete ${unused.length} unused image(s) (${fmtSize(unusedBytes)})? Images used by a product or category are not touched.`)) return;
    setBusy(true); setMessage(null);
    try {
      const res = await fetch(`${API_BASE}/admin/images/unused`, { method: 'DELETE', headers: authHeader(token) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Clean-up failed');
      setMessage({ type: 'success', text: `Deleted ${data.removed} unused image(s), freed ${fmtSize(data.bytes)}.` });
      await load();
    } catch (err) { setMessage({ type: 'error', text: err.message }); } finally { setBusy(false); }
  };

  const shown = (files || []).filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase()) && (!unusedOnly || f.used_by === 0));

  return (
    <Modal title="Image library" onClose={onClose} wide>
      <div className="space-y-4">
        <p className="text-sm text-gray-600">Every product and category photo you upload is stored here. Photos are deleted automatically when a product's photo is replaced or removed, or the product is deleted, as long as nothing else uses them. Upload photos here once to use them in the Excel import. In the Excel import sheet, type a photo's exact file name (for example <b>atta-5kg.jpg</b>) in the <b>Image File Name</b> column.</p>
        <div className="flex flex-wrap gap-2 items-center">
          <input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={upload} />
          <Button onClick={() => inputRef.current?.click()} disabled={busy}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload images
          </Button>
          <span className="text-[11px] text-gray-400">Up to 30 at a time, JPG/PNG/WEBP/GIF, 5 MB each. Same name = replaces the old photo.</span>
        </div>
        {message && <p className={`text-xs font-semibold rounded-lg px-3 py-2 border ${message.type === 'success' ? 'text-emerald-800 bg-emerald-50 border-emerald-200' : 'text-rose-700 bg-rose-50 border-rose-100'}`}>{message.text}</p>}
        {files === null ? <Spinner /> : files.length === 0 ? <Empty>No images on the server yet.</Empty> : (
          <>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-gray-600"><b>{files.length}</b> image(s), <b>{fmtSize(totalBytes)}</b> on the server</span>
              <span className={`font-bold px-2 py-0.5 rounded-full ${unused.length ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                {unused.length ? `${unused.length} unused (${fmtSize(unusedBytes)})` : 'No unused images'}
              </span>
              <label className="flex items-center gap-1.5 text-gray-600 font-semibold cursor-pointer">
                <input type="checkbox" checked={unusedOnly} onChange={(e) => setUnusedOnly(e.target.checked)} className="w-3.5 h-3.5 accent-rkmart-700" /> Show unused only
              </label>
              {unused.length > 0 && <Button variant="danger" disabled={busy} onClick={removeUnused} className="ml-auto"><Trash2 className="w-3.5 h-3.5" /> Delete {unused.length} unused</Button>}
            </div>
            <input className={inputClass} placeholder={`Search ${files.length} image(s) by file name`} value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[50vh] overflow-y-auto pr-1">
              {shown.map((f) => (
                <div key={f.url} className="border border-gray-100 rounded-xl overflow-hidden bg-white group relative">
                  <img src={`${f.url}?v=${new Date(f.modified).getTime()}`} alt={f.name} loading="lazy" className="w-full h-24 object-contain bg-gray-50" onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }} />
                  <p className="text-[11px] font-semibold text-gray-700 px-2 pt-1.5 break-all select-all" title="Click to select, then copy">{f.name}</p>
                  <p className={`text-[10px] font-bold px-2 pb-1.5 ${f.used_by ? 'text-emerald-600' : 'text-amber-600'}`}>{f.used_by ? `In use (${f.used_by})` : 'Unused'} · {fmtSize(f.size)}</p>
                  <button type="button" onClick={() => remove(f)} className="absolute top-1 right-1 p-1.5 bg-white/90 rounded-lg text-rose-500 hover:bg-rose-50 shadow" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
            {shown.length === 0 && <p className="text-xs text-gray-400">No image matches your search.</p>}
          </>
        )}
        <div className="flex justify-end"><Button variant="outline" onClick={onClose}>Close</Button></div>
      </div>
    </Modal>
  );
}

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
  const [importing, setImporting] = useState(false);
  const [library, setLibrary] = useState(false);

  // Downloads the whole catalogue (every product and pack size) as an Excel file.
  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadFile('/admin/products/export', `rkmart-products-${new Date().toISOString().slice(0, 10)}.xlsx`, token);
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

  // Pagination (the full list is already in memory, so paging happens here).
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const pages = Math.max(1, Math.ceil(shown.length / limit));
  const currentPage = Math.min(page, pages); // e.g. after deleting the last product on the last page
  const paged = useMemo(() => shown.slice((currentPage - 1) * limit, currentPage * limit), [shown, currentPage, limit]);
  useEffect(() => { setPage(1); }, [q, categoryFilter, limit]);
  const changePage = (n) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExport} disabled={exporting || products.length === 0}>
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />} Export to Excel
          </Button>
          <Button variant="outline" onClick={() => setLibrary(true)}><Images className="w-4 h-4" /> Image library</Button>
          <Button variant="outline" onClick={() => setImporting(true)}><Upload className="w-4 h-4" /> Import from Excel</Button>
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
            {paged.map((p) => (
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
              {paged.map((p) => (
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
        <Pagination page={currentPage} pages={pages} total={shown.length} limit={limit} onPage={changePage} onLimit={setLimit} sizes={[10, 25, 50, 100]} noun="products" />
        </>
      )}
      {library && <ImageLibraryModal token={token} onClose={() => setLibrary(false)} />}
      {importing && <ImportModal token={token} onClose={() => setImporting(false)} />}
      {editing && <ProductForm product={editing.id ? editing : null} categories={categories} onClose={() => setEditing(null)} />}
    </div>
  );
}
