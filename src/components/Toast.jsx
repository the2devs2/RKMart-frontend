import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { selectToast, clearToast } from '../store/uiSlice';

const Toast = () => {
  const dispatch = useDispatch();
  const toast = useSelector(selectToast);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        dispatch(clearToast());
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast, dispatch]);

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />,
    info: <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />,
  };

  return (
    <div className="fixed top-3 inset-x-3 sm:inset-x-auto sm:top-auto sm:bottom-6 sm:right-6 z-[60] flex justify-center animate-slide-up">
      <div className="flex items-center gap-3 bg-gray-900/95 backdrop-blur-md text-white py-3 px-4 rounded-2xl shadow-xl border border-gray-800 w-full sm:w-auto max-w-sm">
        {icons[toast.type] || icons.info}
        <p className="text-xs sm:text-sm font-semibold flex-1">
          {toast.message}
        </p>
        <button
          type="button"
          onClick={() => dispatch(clearToast())}
          className="text-gray-400 hover:text-white p-1 rounded-full"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
