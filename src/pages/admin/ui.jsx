import React from 'react';
import { X, ImagePlus, Trash2, Loader2 } from 'lucide-react';
import { useUploadImageMutation, apiErrorMessage } from '../../store/api/shopApi';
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
  const [error, setError] = React.useState('');
  const inputRef = React.useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again later
    if (!file) return;
    setError('');
    if (!ALLOWED_TYPES.includes(file.type)) return setError('Please choose a JPG, PNG, WEBP or GIF image.');
    if (file.size > 5 * 1024 * 1024) return setError('That image is larger than 5 MB. Please choose a smaller one.');
    try {
      const result = await upload(file).unwrap();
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
              <Button variant="danger" onClick={() => onChange('')}><Trash2 className="w-3.5 h-3.5" /> Remove</Button>
            )}
          </div>
          <p className="text-[11px] text-gray-400">Browse from your computer. JPG, PNG, WEBP or GIF, up to 5 MB.</p>
          {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
