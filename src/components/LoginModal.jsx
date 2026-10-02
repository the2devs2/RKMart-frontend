import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, Phone, Lock, CheckCircle, User, LogOut, ArrowRight } from 'lucide-react';
import { 
  selectIsLoginModalOpen, 
  closeLoginModal, 
  showToast 
} from '../store/uiSlice';
import { 
  selectIsAuthenticated, 
  selectCurrentUser, 
  loginUser, 
  logoutUser 
} from '../store/userSlice';
import { STORE_INFO } from '../data/mockData';

const LoginModal = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector(selectIsLoginModalOpen);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (phoneNumber.length < 10) {
      dispatch(showToast({ message: 'Please enter a valid 10-digit phone number', type: 'error' }));
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
      dispatch(showToast({ message: 'OTP sent! Use demo code: 1234', type: 'info' }));
    }, 800);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otp === '1234' || otp.length === 4) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        dispatch(loginUser({
          name: 'Shashank Goyal',
          phone: `+91 ${phoneNumber}`,
          email: 'shashank@example.com',
        }));
        dispatch(closeLoginModal());
        dispatch(showToast({ message: 'Logged in successfully! Welcome back 👋', type: 'success' }));
      }, 700);
    } else {
      dispatch(showToast({ message: 'Invalid OTP. Enter 1234', type: 'error' }));
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(closeLoginModal());
    dispatch(showToast({ message: 'Logged out successfully', type: 'info' }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={() => dispatch(closeLoginModal())}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl z-10 overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rkmart-50 text-rkmart-700 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900 leading-tight">
                {isAuthenticated ? 'My Profile' : 'Sign In / Register'}
              </h3>
              <p className="text-xs text-gray-500 font-medium">
                {STORE_INFO.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dispatch(closeLoginModal())}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {isAuthenticated ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="w-12 h-12 rounded-full bg-rkmart-700 text-white font-black text-lg flex items-center justify-center">
                  {currentUser.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900">
                    {currentUser.name}
                  </h4>
                  <p className="text-xs text-gray-500">{currentUser.phone}</p>
                  <p className="text-xs text-gray-400">{currentUser.email}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs font-semibold text-gray-700">
                <div className="p-3 bg-white rounded-xl border border-gray-100 flex justify-between items-center">
                  <span>Total Orders:</span>
                  <span className="font-bold text-rkmart-700">1 Delivered</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-gray-100 flex justify-between items-center">
                  <span>Loyalty Coins:</span>
                  <span className="font-bold text-amber-600">120 Coins (₹120)</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 py-3 rounded-2xl text-xs font-bold transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          ) : (
            <div>
              {step === 'phone' ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <p className="text-xs text-gray-600">
                    Enter your phone number to receive a one-time verification code for fast checkout and tracking.
                  </p>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-xs font-bold text-gray-500">
                      +91
                    </div>
                    <input
                      type="tel"
                      maxLength={10}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                      placeholder="9876543210"
                      className="w-full pl-12 pr-4 py-3 text-sm font-semibold border border-gray-200 rounded-2xl focus:outline-none focus:border-rkmart-600"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || phoneNumber.length < 10}
                    className="w-full bg-rkmart-700 hover:bg-rkmart-800 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-3.5 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>{loading ? 'Sending OTP...' : 'Continue'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-[11px] text-gray-400 text-center">
                    By continuing, you agree to RK Smart Store's Terms & Conditions and Privacy Policy.
                  </p>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Code sent to +91 {phoneNumber}</span>
                    <button
                      type="button"
                      onClick={() => setStep('phone')}
                      className="text-rkmart-700 font-bold hover:underline"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      maxLength={4}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter 4-digit OTP (e.g. 1234)"
                      className="w-full py-3 px-4 text-center tracking-widest text-lg font-black border border-gray-200 rounded-2xl focus:outline-none focus:border-rkmart-600"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otp.length < 4}
                    className="w-full bg-rkmart-700 hover:bg-rkmart-800 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-3.5 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
                    <CheckCircle className="w-4 h-4" />
                  </button>

                  <div className="text-center">
                    <span className="text-xs text-gray-400">Didn't receive code? </span>
                    <button
                      type="button"
                      onClick={() => dispatch(showToast({ message: 'OTP resent! Demo code: 1234', type: 'info' }))}
                      className="text-xs text-rkmart-700 font-bold hover:underline"
                    >
                      Resend OTP
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
