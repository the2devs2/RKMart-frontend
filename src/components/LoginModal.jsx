import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Phone,
  Lock,
  User,
  Mail,
  LogOut,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import {
  selectIsLoginModalOpen,
  closeLoginModal,
  showToast,
} from '../store/uiSlice';
import {
  selectIsAuthenticated,
  selectCurrentUser,
  logoutUser,
} from '../store/userSlice';
import {
  useLoginMutation,
  useRegisterMutation,
} from '../store/api/authApi';
import {
  loginSchema,
  registerSchema,
  validateWithYup,
} from '../validations/authValidation';
import { STORE_INFO } from '../data/mockData';

const LoginModal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isOpen = useSelector(selectIsLoginModalOpen);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);

  // RTK Query Mutations
  const [login, { isLoading: isLoginLoading }] = useLoginMutation();
  const [register, { isLoading: isRegisterLoading }] = useRegisterMutation();

  // Active Tab: 'login' | 'register'
  const [activeTab, setActiveTab] = useState('login');

  // Form Fields: Login
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Form Fields: Register
  const [registerName, setRegisterName] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  // Validation & Server Errors
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  // Clear errors when modal opens or tab switches
  useEffect(() => {
    if (isOpen) {
      setErrors({});
      setServerError('');
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const handleClose = () => {
    dispatch(closeLoginModal());
    setErrors({});
    setServerError('');
  };

  const handleSwitchTab = (tab) => {
    setActiveTab(tab);
    setErrors({});
    setServerError('');
  };

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (serverError) setServerError('');
  };

  // Submit Login with Yup validation + RTK Query
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const formData = {
      phone: loginPhone.trim(),
      password: loginPassword,
    };

    // Yup Validation
    const validation = await validateWithYup(loginSchema, formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});

    try {
      const response = await login(formData).unwrap();
      const userName = response.user?.name || 'Customer';
      dispatch(
        showToast({
          message: `Welcome back, ${userName}! Logged in successfully 👋`,
          type: 'success',
        })
      );
      handleClose();
    } catch (err) {
      const msg =
        err?.data?.message ||
        err?.error ||
        'Unable to log in. Please check your credentials or backend server.';
      setServerError(msg);
    }
  };

  // Submit Register with Yup validation + RTK Query
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const formData = {
      name: registerName.trim(),
      phone: registerPhone.trim(),
      email: registerEmail.trim(),
      password: registerPassword,
      confirmPassword: registerConfirmPassword,
    };

    // Yup Validation
    const validation = await validateWithYup(registerSchema, formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});

    try {
      const response = await register({
        phone: formData.phone,
        password: formData.password,
        name: formData.name || null,
        email: formData.email || null,
      }).unwrap();

      const userName = response.user?.name || 'Shopper';
      dispatch(
        showToast({
          message: `Welcome to RK Mart, ${userName}! Account created successfully 🎉`,
          type: 'success',
        })
      );
      handleClose();
    } catch (err) {
      const msg =
        err?.data?.message ||
        err?.error ||
        'Failed to create account. Please check the information provided.';
      setServerError(msg);
    }
  };

  // Logout handler
  const goTo = (path) => {
    handleClose();
    navigate(path);
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    handleClose();
    dispatch(
      showToast({ message: 'You have been logged out successfully.', type: 'info' })
    );
  };

  const isSubmitting = isLoginLoading || isRegisterLoading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in transition-opacity"
        onClick={handleClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl z-10 overflow-hidden animate-slide-up border border-gray-100 my-auto">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rkmart-50 text-rkmart-700 flex items-center justify-center border border-rkmart-100 shadow-sm">
              <User className="w-5 h-5 text-rkmart-700" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900 leading-tight">
                {isAuthenticated
                  ? 'My Profile'
                  : activeTab === 'login'
                  ? 'Sign In to RK Mart'
                  : 'Create RK Mart Account'}
              </h3>
              <p className="text-xs text-rkgreen-700 font-semibold italic">
                {STORE_INFO.tagline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {isAuthenticated ? (
            /* Logged-In User Profile View */
            <div className="space-y-5">
              <div className="flex items-center gap-4 p-4 bg-gradient-to-br from-rkmart-50/50 to-gray-50 rounded-2xl border border-rkmart-100">
                <div className="w-14 h-14 rounded-2xl bg-rkmart-700 text-white font-black text-xl flex items-center justify-center shadow-md">
                  {(currentUser?.name || currentUser?.phone || 'U')
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-black text-gray-900 truncate">
                      {currentUser?.name || 'Valued Shopper'}
                    </h4>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {currentUser?.role === 'admin' ? 'Admin' : 'Member'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-gray-600 mt-0.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span>+91 {currentUser?.phone}</span>
                  </p>
                  {currentUser?.email && (
                    <p className="text-xs text-gray-500 truncate flex items-center gap-1.5 mt-0.5">
                      <Mail className="w-3.5 h-3.5 text-gray-400" />
                      <span>{currentUser.email}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Status and Fast Delivery Badges */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[11px] text-gray-400 font-medium">Verified</span>
                    <span className="text-xs font-bold text-gray-800">Active Member</span>
                  </div>
                </div>

                <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[11px] text-gray-400 font-medium">Express</span>
                    <span className="text-xs font-bold text-gray-800">30 Min Delivery</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                {currentUser?.role === 'admin' ? (
                  <button
                    type="button"
                    onClick={() => goTo('/admin')}
                    className="w-full bg-gray-900 hover:bg-black text-white py-3.5 rounded-2xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>Open Admin Panel</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => goTo('/orders')}
                    className="w-full bg-gray-900 hover:bg-black text-white py-3.5 rounded-2xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>My Orders &amp; Tracking</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full bg-rkmart-700 hover:bg-rkmart-800 text-white py-3.5 rounded-2xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Continue Shopping</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 py-3 rounded-2xl text-xs font-bold transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          ) : (
            /* Unauthenticated Auth Form View */
            <div>
              {/* Tab Selector: Sign In vs Create Account */}
              <div className="flex bg-gray-100/80 p-1 rounded-2xl mb-5">
                <button
                  type="button"
                  onClick={() => handleSwitchTab('login')}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                    activeTab === 'login'
                      ? 'bg-white text-rkmart-700 shadow-sm'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchTab('register')}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                    activeTab === 'register'
                      ? 'bg-white text-rkmart-700 shadow-sm'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Server-side Error Alert */}
              {serverError && (
                <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700 animate-fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 font-medium">{serverError}</div>
                </div>
              )}

              {/* 1. SIGN IN TAB */}
              {activeTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                  {/* Mobile Number Field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-xs font-bold text-gray-500">
                        +91
                      </div>
                      <input
                        type="tel"
                        maxLength={10}
                        value={loginPhone}
                        onChange={(e) => {
                          setLoginPhone(e.target.value.replace(/\D/g, ''));
                          clearFieldError('phone');
                        }}
                        placeholder="9876543210"
                        className={`w-full pl-12 pr-4 py-3 text-sm font-semibold border rounded-2xl focus:outline-none transition-all placeholder:font-normal placeholder:text-gray-400 ${
                          errors.phone
                            ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
                            : 'border-gray-200 focus:border-rkmart-600 focus:ring-2 focus:ring-rkmart-100'
                        }`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>

                  {/* Password Field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value);
                          clearFieldError('password');
                        }}
                        placeholder="Enter your password"
                        className={`w-full pl-10 pr-11 py-3 text-sm font-semibold border rounded-2xl focus:outline-none transition-all placeholder:font-normal placeholder:text-gray-400 ${
                          errors.password
                            ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
                            : 'border-gray-200 focus:border-rkmart-600 focus:ring-2 focus:ring-rkmart-100'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600"
                        tabIndex={-1}
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{errors.password}</span>
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-rkmart-700 hover:bg-rkmart-800 disabled:bg-gray-300 disabled:text-gray-500 text-white font-bold py-3.5 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99] mt-2 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isLoginLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="text-center pt-2">
                    <p className="text-xs text-gray-500">
                      Don't have an account?{' '}
                      <button
                        type="button"
                        onClick={() => handleSwitchTab('register')}
                        className="text-rkmart-700 font-bold hover:underline"
                      >
                        Create an account
                      </button>
                    </p>
                  </div>
                </form>
              ) : (
                /* 2. CREATE ACCOUNT TAB */
                <form onSubmit={handleRegisterSubmit} noValidate className="space-y-3.5">
                  {/* Full Name Field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Full Name <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={registerName}
                        onChange={(e) => {
                          setRegisterName(e.target.value);
                          clearFieldError('name');
                        }}
                        placeholder="e.g. Rahul Sharma"
                        className={`w-full pl-10 pr-4 py-2.5 text-sm font-semibold border rounded-2xl focus:outline-none transition-all placeholder:font-normal placeholder:text-gray-400 ${
                          errors.name
                            ? 'border-rose-400 bg-rose-50/20'
                            : 'border-gray-200 focus:border-rkmart-600 focus:ring-2 focus:ring-rkmart-100'
                        }`}
                      />
                    </div>
                    {errors.name && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  {/* Phone Field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-xs font-bold text-gray-500">
                        +91
                      </div>
                      <input
                        type="tel"
                        maxLength={10}
                        value={registerPhone}
                        onChange={(e) => {
                          setRegisterPhone(e.target.value.replace(/\D/g, ''));
                          clearFieldError('phone');
                        }}
                        placeholder="9876543210"
                        className={`w-full pl-12 pr-4 py-2.5 text-sm font-semibold border rounded-2xl focus:outline-none transition-all placeholder:font-normal placeholder:text-gray-400 ${
                          errors.phone
                            ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
                            : 'border-gray-200 focus:border-rkmart-600 focus:ring-2 focus:ring-rkmart-100'
                        }`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>

                  {/* Email Field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Email Address <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        value={registerEmail}
                        onChange={(e) => {
                          setRegisterEmail(e.target.value);
                          clearFieldError('email');
                        }}
                        placeholder="e.g. rahul@example.com"
                        className={`w-full pl-10 pr-4 py-2.5 text-sm font-semibold border rounded-2xl focus:outline-none transition-all placeholder:font-normal placeholder:text-gray-400 ${
                          errors.email
                            ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                            : 'border-gray-200 focus:border-rkmart-600 focus:ring-2 focus:ring-rkmart-100'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Password Field */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-gray-700">
                        Password <span className="text-rose-500">*</span>
                      </label>
                      <span className="text-[11px] text-gray-400">Min 6 chars</span>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showRegisterPassword ? 'text' : 'password'}
                        value={registerPassword}
                        onChange={(e) => {
                          setRegisterPassword(e.target.value);
                          clearFieldError('password');
                        }}
                        placeholder="Create a strong password"
                        className={`w-full pl-10 pr-11 py-2.5 text-sm font-semibold border rounded-2xl focus:outline-none transition-all placeholder:font-normal placeholder:text-gray-400 ${
                          errors.password
                            ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                            : 'border-gray-200 focus:border-rkmart-600 focus:ring-2 focus:ring-rkmart-100'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600"
                        tabIndex={-1}
                      >
                        {showRegisterPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{errors.password}</span>
                      </p>
                    )}
                  </div>

                  {/* Confirm Password Field */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Confirm Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showRegisterPassword ? 'text' : 'password'}
                        value={registerConfirmPassword}
                        onChange={(e) => {
                          setRegisterConfirmPassword(e.target.value);
                          clearFieldError('confirmPassword');
                        }}
                        placeholder="Confirm password"
                        className={`w-full pl-10 pr-4 py-2.5 text-sm font-semibold border rounded-2xl focus:outline-none transition-all placeholder:font-normal placeholder:text-gray-400 ${
                          errors.confirmPassword
                            ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                            : 'border-gray-200 focus:border-rkmart-600 focus:ring-2 focus:ring-rkmart-100'
                        }`}
                      />
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{errors.confirmPassword}</span>
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-rkmart-700 hover:bg-rkmart-800 disabled:bg-gray-300 disabled:text-gray-500 text-white font-bold py-3.5 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99] mt-2 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isRegisterLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating account...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Create RK Mart Account</span>
                      </>
                    )}
                  </button>

                  <div className="text-center pt-1">
                    <p className="text-xs text-gray-500">
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => handleSwitchTab('login')}
                        className="text-rkmart-700 font-bold hover:underline"
                      >
                        Sign In
                      </button>
                    </p>
                  </div>
                </form>
              )}

              <p className="text-[11px] text-gray-400 text-center mt-4 leading-relaxed">
                By continuing, you agree to RK Mart's Terms of Service and Privacy Policy.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
