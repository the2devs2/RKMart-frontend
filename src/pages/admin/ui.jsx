import React from 'react';
import { X, ImagePlus, Trash2, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useUploadImageMutation, useCleanupImageMutation, apiErrorMessage } from '../../store/api/shopApi';
import { PLACEHOLDER_IMAGE } from '../../utils/catalog';

export const inputClass =
  'w-full py-2 px-3 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-rkmart-600 focus:ring-2 focus:ring-rkmart-600/10';

export function Button({ variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-rkmart-700 hover:bg-rkmart-800 text-white',
    dark: 'bg-gray-900 hover:bg-black text-white',
    outline: 'bg-white border border-gray-200 hover:bg-gray-50 text-gray-700',
    danger: 'bg-white border border-rose-200 hover:bg-rose-50 text-rose-600',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  };
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
    />
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-gray-700 mb-1">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-gray-400 mt-1">{hint}</span>}
    </label>
  );
}

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${wide ? 'max-w-3xl' : 'max-w-md'} my-8`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-black text-gray-900">{title}</h3>
          <button type="button" onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Spinner() {
  return <div className="py-16 text-center text-sm text-gray-400">Loading...</div>;
}

export function Empty({ children }) {
  return <div className="py-16 text-center text-sm text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">{children}</div>;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// "Browse from computer" picker: uploads the chosen file and hands back its URL via onChange.
export function ImageUpload({ value, onChange, label = 'Image' }) {
  const [upload, { isLoading }] = useUploadImageMutation();
  const [cleanup] = useCleanupImageMutation();
  const [error, setError] = React.useState('');
  const inputRef = React.useRef(null);

  // Photos uploaded during this edit. If one is replaced, removed, or the form is closed without saving,
  // it is deleted from the server again (the server refuses if a saved product still uses it), so nothing is left orphaned.
  const sessionUploads = React.useRef(new Set());
  const cleanupRef = React.useRef(cleanup);
  cleanupRef.current = cleanup;
  const discard = (url) => {
    if (!url || !sessionUploads.current.has(url)) return;
    sessionUploads.current.delete(url);
    cleanupRef.current(url).unwrap().catch(() => {});
  };
  React.useEffect(() => () => {
    [...sessionUploads.current].forEach((url) => cleanupRef.current(url).unwrap().catch(() => {}));
    sessionUploads.current.clear();
  }, []);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again later
    if (!file) return;
    setError('');
    if (!ALLOWED_TYPES.includes(file.type)) return setError('Please choose a JPG, PNG, WEBP or GIF image.');
    if (file.size > 5 * 1024 * 1024) return setError('That image is larger than 5 MB. Please choose a smaller one.');
    try {
      const result = await upload(file).unwrap();
      discard(value); // the photo we are replacing, if it was uploaded in this same edit
      sessionUploads.current.add(result.url);
      onChange(result.url);
    } catch (err) {
      setError(apiErrorMessage(err, 'Upload failed. Please try again.'));
    }
  };

  return (
    <div>
      <span className="block text-xs font-bold text-gray-700 mb-1">{label}</span>
      <div className="flex items-center gap-3">
        <div className="w-20 h-20 rounded-xl border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-rkmart-700" />
          ) : (
            <img
              src={value || PLACEHOLDER_IMAGE}
              alt=""
              className="w-full h-full object-contain"
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_IMAGE; }}
            />
          )}
        </div>
        <div className="space-y-1.5">
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleFile} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={isLoading} onClick={() => inputRef.current?.click()}>
              <ImagePlus className="w-4 h-4" /> {value ? 'Change image' : 'Choose image'}
            </Button>
            {value && !isLoading && (
              <Button variant="danger" onClick={() => { discard(value); onChange(''); }}><Trash2 className="w-3.5 h-3.5" /> Remove</Button>
            )}
          </div>
          <p className="text-[11px] text-gray-400">Browse from your computer. JPG, PNG, WEBP or GIF, up to 5 MB.</p>
          {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}

// Numbers to show in the pager: 1 … 4 5 [6] 7 8 … 20
function pageWindow(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const out = [1];
  const from = Math.max(2, page - 1);
  const to = Math.min(pages - 1, page + 1);
  if (from > 2) out.push('...');
  for (let i = from; i <= to; i += 1) out.push(i);
  if (to < pages - 1) out.push('...');
  out.push(pages);
  return out;
}

// Page controls: "Showing 11-20 of 57", previous/next, page numbers and a page-size picker.
export function Pagination({ page, pages, total, limit, onPage, onLimit, sizes = [10, 20, 50], noun = 'items' }) {
  if (total === 0) return null;
  const first = (page - 1) * limit + 1;
  const last = Math.min(total, page * limit);
  const btn = 'min-w-9 h-9 px-2 inline-flex items-center justify-center rounded-lg text-xs font-bold border transition-colors';
  return (
    <nav aria-label="Pagination" className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
      <p className="text-xs text-gray-500">
        Showing <b className="text-gray-800">{first}-{last}</b> of <b className="text-gray-800">{total}</b> {noun}
      </p>
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)} className={`${btn} bg-white border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed`}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        {/* Phones: a compact "Page 2 of 6"; larger screens: numbered buttons */}
        <span className="sm:hidden text-xs font-bold text-gray-700 px-2">Page {page} of {pages}</span>
        <div className="hidden sm:flex items-center gap-1.5">
          {pageWindow(page, pages).map((n, i) => n === '...' ? (
            <span key={`gap-${i}`} className="px-1 text-gray-400">…</span>
          ) : (
            <button key={n} type="button" aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)} className={`${btn} ${n === page ? 'bg-gray-900 border-gray-900 text-white' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
              {n}
            </button>
          ))}
        </div>
        <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)} className={`${btn} bg-white border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed`}>
          <ChevronRight className="w-4 h-4" />
        </button>
        {onLimit && (
          <select aria-label="Items per page" value={limit} onChange={(e) => onLimit(Number(e.target.value))} className="h-9 ml-1 px-2 text-xs font-bold border border-gray-200 rounded-lg bg-white text-gray-700">
            {sizes.map((s) => <option key={s} value={s}>{s} / page</option>)}
          </select>
        )}
      </div>
    </nav>
  );
}
