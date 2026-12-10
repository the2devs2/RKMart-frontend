import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, MapPin, Check, Home, Plus } from 'lucide-react';
import {
  selectActiveAddress,
  selectSavedAddresses,
  selectIsAuthenticated,
  setActiveAddress,
  addSavedAddress,
} from '../store/userSlice';
import { selectIsLocationModalOpen, closeLocationModal, showToast } from '../store/uiSlice';
import { useAddAddressMutation } from '../store/api/authApi';
import { apiErrorMessage } from '../store/api/shopApi';
import { DELIVERY_MINUTES } from '../utils/catalog';

const EMPTY = { street: '', landmark: '', city: '', state: '', pincode: '' };

const LocationModal = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector(selectIsLocationModalOpen);
  const activeAddress = useSelector(selectActiveAddress);
  const savedAddresses = useSelector(selectSavedAddresses);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [addAddress, { isLoading }] = useAddAddressMutation();

  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  if (!isOpen) return null;

  const close = () => {
    setShowForm(false);
    setError('');
    dispatch(closeLocationModal());
  };

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSelect = (addr) => {
    dispatch(setActiveAddress(addr));
    dispatch(showToast({ message: 'Delivery address updated', type: 'success' }));
    close();
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const street = form.street.trim();
    const city = form.city.trim();
    const state = form.state.trim();
    if (!street || !city || !state) return setError('Please fill in the address, city and state.');
    if (!/^\d{6}$/.test(form.pincode)) return setError('Enter a valid 6-digit pincode.');
    setError('');

    const fullStreet = form.landmark.trim() ? `${street} (Near ${form.landmark.trim()})` : street;
    const address = { type: 'Home', tag: 'Saved', street: fullStreet, city, state, pincode: form.pincode, landmark: form.landmark.trim() };
    if (isAuthenticated) {
      try {
        await addAddress({ street: fullStreet, city, state, pincode: form.pincode, is_default: savedAddresses.length === 0 }).unwrap();
      } catch (err) {
        return setError(apiErrorMessage(err, 'Could not save the address.'));
      }
    } else {
      dispatch(addSavedAddress(address));
    }
    dispatch(setActiveAddress(address));
    setForm(EMPTY);
    dispatch(showToast({ message: 'Delivery address saved', type: 'success' }));
    close();
  };

  const input = 'w-full py-2.5 px-3.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-rkmart-600';
  const formOpen = showForm || savedAddresses.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={close} />

      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl z-10 overflow-hidden animate-slide-up max-h-[90vh] flex flex-col">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rkmart-50 text-rkmart-700 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900 leading-tight">Delivery Address</h3>
              <p className="text-xs text-gray-500 font-medium">We deliver within {DELIVERY_MINUTES} minutes of approval</p>
            </div>
          </div>
          <button type="button" onClick={close} className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {savedAddresses.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Saved addresses</h4>
              {savedAddresses.map((addr) => {
                const isSelected = activeAddress.street === addr.street && activeAddress.pincode === addr.pincode;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelect(addr)}
                    className={`w-full text-left flex items-start gap-3 p-3.5 rounded-2xl border transition-all ${
                      isSelected ? 'border-rkmart-500 bg-rkmart-50/60' : 'border-gray-100 hover:border-rkmart-200'
                    }`}
                  >
                    <Home className="w-4 h-4 mt-0.5 text-rkmart-700 flex-shrink-0" />
                    <div className="flex-1 text-xs text-gray-700">
                      <p className="font-semibold text-gray-900">{addr.street}</p>
                      <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-rkmart-700 text-white flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {!formOpen && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="w-full flex items-center justify-center gap-2 border border-dashed border-rkmart-300 text-rkmart-700 font-bold text-sm py-3 rounded-2xl hover:bg-rkmart-50"
            >
              <Plus className="w-4 h-4" /> Add a new address
            </button>
          )}

          {formOpen && (
            <form onSubmit={handleSave} className="space-y-3">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">New address</h4>
              <input className={input} placeholder="House / flat no., building, street, area" value={form.street} onChange={set('street')} />
              <input className={input} placeholder="Landmark (optional)" value={form.landmark} onChange={set('landmark')} />
              <div className="grid grid-cols-2 gap-3">
                <input className={input} placeholder="City" value={form.city} onChange={set('city')} />
                <input className={input} placeholder="State" value={form.state} onChange={set('state')} />
              </div>
              <input
                className={input}
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit pincode"
                value={form.pincode}
                onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value.replace(/\D/g, '') }))}
              />
              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-rkmart-700 hover:bg-rkmart-800 disabled:opacity-60 text-white font-bold py-3 rounded-xl"
              >
                {isLoading ? 'Saving...' : 'Save & deliver here'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
