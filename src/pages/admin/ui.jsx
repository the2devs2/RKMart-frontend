import React from 'react';
import { X } from 'lucide-react';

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
