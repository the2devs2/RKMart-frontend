import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, MapPin, Navigation, Check, Home, Briefcase, Plus } from 'lucide-react';
import { selectActiveAddress, selectSavedAddresses, setActiveAddress } from '../store/userSlice';
import { selectIsLocationModalOpen, closeLocationModal, showToast } from '../store/uiSlice';

const LocationModal = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector(selectIsLocationModalOpen);
  const activeAddress = useSelector(selectActiveAddress);
  const savedAddresses = useSelector(selectSavedAddresses);

  const [pincode, setPincode] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);

  if (!isOpen) return null;

  const handleSelectAddress = (addr) => {
    dispatch(setActiveAddress(addr));
    dispatch(closeLocationModal());
    dispatch(showToast({ message: `Location updated to ${addr.type}`, type: 'success' }));
  };

  const handleDetectLocation = () => {
    setIsDetecting(true);
    setTimeout(() => {
      setIsDetecting(false);
      const detected = {
        type: 'Current GPS',
        tag: 'Detected',
        street: 'Near Gaurav Tower, Malviya Nagar',
        city: 'Jaipur',
        state: 'Rajasthan',
        pincode: '302017',
      };
      dispatch(setActiveAddress(detected));
      dispatch(closeLocationModal());
      dispatch(showToast({ message: 'GPS location detected! 10-15 Min delivery available ⚡', type: 'success' }));
    }, 1200);
  };

  const handlePincodeSubmit = (e) => {
    e.preventDefault();
    if (pincode.length === 6) {
      const customAddr = {
        type: 'Selected Area',
        tag: 'Pincode',
        street: `Sector 4, RK Mart Delivery Zone - ${pincode}`,
        city: 'Jaipur',
        state: 'Rajasthan',
        pincode,
      };
      dispatch(setActiveAddress(customAddr));
      dispatch(closeLocationModal());
      dispatch(showToast({ message: `Delivery enabled for pincode ${pincode}`, type: 'success' }));
    } else {
      dispatch(showToast({ message: 'Please enter a valid 6-digit pincode', type: 'error' }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={() => dispatch(closeLocationModal())}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl z-10 overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rkmart-50 text-rkmart-700 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900 leading-tight">
                Select Delivery Location
              </h3>
              <p className="text-xs text-gray-500 font-medium">
                Ensure quick 10-15 minute grocery doorstep delivery
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dispatch(closeLocationModal())}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Detect Location Button */}
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={isDetecting}
            className="w-full flex items-center justify-center gap-2 bg-rkmart-50 hover:bg-rkmart-100 text-rkmart-700 border border-rkmart-200 font-bold py-3 px-4 rounded-2xl transition-all"
          >
            <Navigation className={`w-4 h-4 ${isDetecting ? 'animate-spin' : ''}`} />
            <span className="text-xs sm:text-sm">
              {isDetecting ? 'Detecting current GPS location...' : 'Use My Current Location (GPS)'}
            </span>
          </button>

          <div className="relative flex items-center justify-center">
            <hr className="w-full border-gray-200" />
            <span className="absolute bg-white px-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Or Enter Pincode
            </span>
          </div>

          {/* Pincode Search form */}
          <form onSubmit={handlePincodeSubmit} className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 6-digit Pincode (e.g. 302017)"
              className="flex-1 py-2.5 px-3.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-rkmart-600"
            />
            <button
              type="submit"
              className="bg-gray-900 hover:bg-black text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl transition-colors"
            >
              Check
            </button>
          </form>

          {/* Saved Addresses list */}
          <div className="pt-2">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5">
              Saved Addresses
            </h4>

            <div className="space-y-2">
              {savedAddresses.map((addr) => {
                const isSelected = activeAddress.street === addr.street;
                const Icon = addr.type.toLowerCase().includes('office') ? Briefcase : Home;

                return (
                  <div
                    key={addr.id}
                    onClick={() => handleSelectAddress(addr)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'border-rkmart-500 bg-rkmart-50/60 ring-1 ring-rkmart-500'
                        : 'border-gray-100 hover:border-gray-200 bg-white'
                    }`}
                  >
                    <div className={`p-2 rounded-xl mt-0.5 ${isSelected ? 'bg-rkmart-700 text-white' : 'bg-gray-100 text-gray-600'}`}>
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-900">
                          {addr.type}
                        </span>
                        <span className="text-[10px] bg-gray-100 text-gray-600 font-semibold px-2 py-0.5 rounded-full">
                          {addr.tag}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 truncate">
                        {addr.street}, {addr.city} - {addr.pincode}
                      </p>
                      {addr.landmark && (
                        <span className="text-[11px] text-gray-400">
                          Landmark: {addr.landmark}
                        </span>
                      )}
                    </div>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-rkmart-700 text-white flex items-center justify-center flex-shrink-0 mt-1">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
