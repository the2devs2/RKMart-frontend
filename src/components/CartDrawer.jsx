import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Tag, 
  ArrowRight, 
  CheckCircle, 
  Sparkles, 
  ShieldCheck, 
  MapPin, 
  Clock,
  Zap
} from 'lucide-react';
import { 
  selectCartItems, 
  selectCartTotalCount, 
  selectCartSubtotal, 
  selectCartMrpTotal,
  selectCartCoupon, 
  selectDeliveryFee, 
  selectGrandTotal, 
  selectTotalSavings,
  addToCart, 
  decreaseQuantity, 
  removeFromCart, 
  clearCart, 
  applyCoupon, 
  removeCoupon 
} from '../store/cartSlice';
import { selectActiveAddress, selectIsAuthenticated, selectCurrentUser } from '../store/userSlice';
import { selectIsCartOpen, closeCart, openLocationModal, openLoginModal, showToast } from '../store/uiSlice';
import { usePlaceOrderMutation, apiErrorMessage } from '../store/api/shopApi';
import { productApi } from '../store/api/productApi';
import { DELIVERY_MINUTES, PLACEHOLDER_IMAGE, formatDateTime } from '../utils/catalog';

const CartDrawer = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector(selectIsCartOpen);
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartTotalCount);
  const subtotal = useSelector(selectCartSubtotal);
  const mrpTotal = useSelector(selectCartMrpTotal);
  const coupon = useSelector(selectCartCoupon);
  const deliveryFee = useSelector(selectDeliveryFee);
  const grandTotal = useSelector(selectGrandTotal);
  const totalSavings = useSelector(selectTotalSavings);
  const activeAddress = useSelector(selectActiveAddress);

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [placed, setPlaced] = useState(null); // response of the last successful order
  const [checkoutError, setCheckoutError] = useState('');
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);
  const [placeOrder, { isLoading: isPlacing }] = usePlaceOrderMutation();
  const navigate = useNavigate();

  // Closing the drawer (backdrop, X, or navigating away) dismisses the confirmation screen.
  useEffect(() => {
    if (!isOpen) {
      setPlaced(null);
      setCheckoutError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const freeDeliveryThreshold = 299;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));

  const handleApplyCoupon = (codeToApply) => {
    const code = codeToApply || couponInput;
    if (!code) return;
    try {
      dispatch(applyCoupon(code));
      setCouponInput('');
      setCouponError('');
      dispatch(showToast({ message: 'Coupon applied successfully! 🎉', type: 'success' }));
    } catch {
      setCouponError('Invalid coupon. Try "RKMART50"');
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
    dispatch(showToast({ message: 'Coupon removed', type: 'info' }));
  };

  const handleCheckout = async () => {
    setCheckoutError('');
    if (!isAuthenticated) {
      dispatch(closeCart());
      dispatch(openLoginModal());
      dispatch(showToast({ message: 'Please sign in to place your order', type: 'info' }));
      return;
    }
    if (!activeAddress.street) {
      dispatch(openLocationModal());
      dispatch(showToast({ message: 'Add a delivery address to continue', type: 'info' }));
      return;
    }

    const address = [activeAddress.street, activeAddress.city, activeAddress.state, activeAddress.pincode]
      .filter(Boolean)
      .join(', ');
    try {
      const result = await placeOrder({
        shipping_address: `${address} | Phone: ${currentUser.phone}`,
        items: items.map((item) => ({ variant_id: item.variantId, quantity: item.quantity })),
        coupon_code: coupon?.code,
      }).unwrap();
      dispatch(clearCart());
      setPlaced(result);
    } catch (err) {
      setCheckoutError(apiErrorMessage(err, 'We could not place your order. Please try again.'));
      // Stock or prices may have changed - pull the fresh catalog so the cart corrects itself.
      dispatch(productApi.util.invalidateTags(['Search', 'Product']));
    }
  };

  const closeAfterOrder = (path) => {
    setPlaced(null);
    dispatch(closeCart());
    if (path) navigate(path);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={() => dispatch(closeCart())}
      />

      {/* Drawer content */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl z-10 flex flex-col justify-between overflow-hidden animate-slide-left">
        {/* Drawer Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rkmart-50 text-rkmart-700 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-gray-900 leading-tight">
                My Cart ({count} {count === 1 ? 'item' : 'items'})
              </h2>
              <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                <Zap className="w-3 h-3 fill-emerald-500 text-emerald-500" />
                Delivery within {DELIVERY_MINUTES} mins
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dispatch(closeCart())}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Order Confirmation */}
        {placed ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center bg-white">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-1">Order #{placed.orderId} placed!</h3>
            <p className="text-xs sm:text-sm text-gray-600 max-w-xs mb-4">
              RK Mart will confirm your order shortly. You pay <span className="font-bold">₹{placed.totalAmount}</span> in cash on delivery.
            </p>
            <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-3 rounded-2xl text-xs font-semibold w-full max-w-xs mb-5">
              Delivery promised by <span className="font-bold">{formatDateTime(placed.etaAt)}</span>
              <span className="block font-medium text-emerald-700">({DELIVERY_MINUTES} minutes from now)</span>
            </div>
            <button
              type="button"
              onClick={() => closeAfterOrder('/orders')}
              className="w-full max-w-xs bg-rkmart-700 hover:bg-rkmart-800 text-white font-bold py-3 rounded-2xl mb-2"
            >
              Track my order
            </button>
            <button type="button" onClick={() => closeAfterOrder()} className="text-xs font-bold text-gray-500 hover:underline">
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            {/* Free Delivery Meter */}
            {items.length > 0 && (
              <div className="bg-gradient-to-r from-rkmart-50 to-orange-50 px-4 py-3 border-b border-gray-100">
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-gray-800">
                    {remainingForFreeDelivery === 0 ? (
                      <span className="text-emerald-700 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        Yay! You unlocked FREE Delivery!
                      </span>
                    ) : (
                      <span>
                        Add <span className="text-rkmart-700">₹{remainingForFreeDelivery}</span> more for <span className="text-emerald-600">FREE Delivery</span>
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] text-gray-500 font-semibold">{progressPercent}%</span>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-rkmart-700 to-rkaccent h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Scrollable Items Container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-4">
                    <ShoppingBag className="w-10 h-10" />
                  </div>
                  <h3 className="text-base font-black text-gray-900 mb-1">
                    Your cart is empty
                  </h3>
                  <p className="text-xs text-gray-500 max-w-xs mb-6">
                    Looks like you haven't added anything yet. Explore our fresh staples, packaged snacks, and daily groceries!
                  </p>
                  <button
                    type="button"
                    onClick={() => dispatch(closeCart())}
                    className="bg-rkmart-700 text-white hover:bg-rkmart-800 px-6 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <>
                  {/* Delivery Location bar */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-2 text-xs">
                      <MapPin className="w-4 h-4 text-rkmart-700 flex-shrink-0" />
                      <div className="truncate max-w-[220px]">
                        <span className="font-bold text-gray-800">Delivering to: </span>
                        <span className="text-gray-500">{activeAddress.street || "Add a delivery address"}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => dispatch(openLocationModal())}
                      className="text-xs font-bold text-rkmart-700 hover:underline flex-shrink-0"
                    >
                      Change
                    </button>
                  </div>

                  {/* Item List */}
                  <div className="space-y-2.5">
                    {items.map((item) => (
                      <div
                        key={`${item.id}-${item.selectedOption}`}
                        className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-gray-100 hover:border-gray-200 transition-all shadow-sm"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_IMAGE; }}
                          className="w-14 h-14 object-contain rounded-xl bg-gray-50 p-1 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-gray-900 truncate">
                            {item.name}
                          </h4>
                          <span className="text-[11px] text-gray-500 font-medium">
                            {item.selectedOption}
                          </span>
                          <div className="flex items-baseline gap-1.5 mt-1">
                            <span className="text-xs font-black text-gray-900">
                              ₹{item.price * item.quantity}
                            </span>
                            {item.mrp && (
                              <span className="text-[10px] text-gray-400 line-through">
                                ₹{item.mrp * item.quantity}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center bg-rkmart-50 border border-rkmart-200 text-rkmart-700 rounded-xl overflow-hidden shadow-sm">
                          <button
                            type="button"
                            onClick={() => dispatch(decreaseQuantity({ id: item.id, selectedOption: item.selectedOption }))}
                            className="p-1 hover:bg-rkmart-700 hover:text-white transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 text-xs font-black min-w-[20px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => dispatch(addToCart({ ...item, selectedOption: item.selectedOption }))}
                            className="p-1 hover:bg-rkmart-700 hover:text-white transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Coupon section */}
                  <div className="pt-2">
                    <div className="p-3 bg-white rounded-2xl border border-dashed border-gray-200 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                        <Tag className="w-4 h-4 text-rkaccent" />
                        <span>Apply Coupon & Save Extra</span>
                      </div>

                      {coupon ? (
                        <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                          <div>
                            <span className="text-xs font-black text-emerald-800 uppercase tracking-wide">
                              {coupon.code}
                            </span>
                            <p className="text-[11px] text-emerald-700 font-medium">
                              {coupon.message}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveCoupon}
                            className="text-xs font-bold text-rose-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={couponInput}
                              onChange={(e) => setCouponInput(e.target.value)}
                              placeholder="Enter coupon (e.g. RKMART50)"
                              className="flex-1 py-1.5 px-3 text-xs uppercase border border-gray-200 rounded-xl focus:outline-none focus:border-rkmart-600"
                            />
                            <button
                              type="button"
                              onClick={() => handleApplyCoupon()}
                              className="bg-gray-900 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl hover:bg-black transition-colors"
                            >
                              Apply
                            </button>
                          </div>
                          {couponError && (
                            <p className="text-[11px] text-rose-500 font-medium">{couponError}</p>
                          )}
                          <div className="flex items-center gap-2 pt-1">
                            <span className="text-[10px] text-gray-500">Popular:</span>
                            <button
                              type="button"
                              onClick={() => handleApplyCoupon('RKMART50')}
                              className="text-[10px] bg-orange-50 border border-orange-200 text-orange-800 font-bold px-2 py-0.5 rounded-md hover:bg-orange-100"
                            >
                              RKMART50 (₹50 OFF)
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bill Details */}
                  <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 space-y-2 text-xs">
                    <h5 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-2">
                      Bill Details
                    </h5>
                    <div className="flex justify-between text-gray-600">
                      <span>Items MRP Total</span>
                      <span className="font-semibold text-gray-800">₹{mrpTotal}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Product Discount</span>
                      <span className="font-bold text-emerald-600">-₹{mrpTotal - subtotal}</span>
                    </div>
                    {coupon && (
                      <div className="flex justify-between text-emerald-700 font-bold">
                        <span>Coupon Savings ({coupon.code})</span>
                        <span>-₹{coupon.discount}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-gray-600">
                      <span className="flex items-center gap-1">
                        Delivery Fee
                        {deliveryFee === 0 && (
                          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded">
                            FREE
                          </span>
                        )}
                      </span>
                      <span>{deliveryFee === 0 ? <span className="line-through text-gray-400">₹25</span> : `₹${deliveryFee}`}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Handling & Packaging</span>
                      <span className="font-semibold text-gray-800">₹4</span>
                    </div>
                    <div className="pt-2 border-t border-gray-200 flex justify-between items-baseline text-sm font-black text-gray-900">
                      <span>Grand Total</span>
                      <span className="text-base text-rkmart-700">₹{grandTotal}</span>
                    </div>
                    {totalSavings > 0 && (
                      <div className="p-2 bg-emerald-100/70 border border-emerald-200 rounded-xl text-center text-xs font-bold text-emerald-800">
                        🎉 Total Savings on this order: ₹{totalSavings}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Bottom Checkout Actions */}
            {items.length > 0 && (
              <div className="p-4 border-t border-gray-100 bg-white space-y-2">
                {checkoutError && (
                  <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-3 py-2">
                    {checkoutError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={isPlacing}
                  className="w-full bg-rkmart-700 hover:bg-rkmart-800 disabled:opacity-60 text-white font-black py-3.5 px-4 rounded-2xl shadow-lg hover:shadow-float flex items-center justify-between transition-all active:scale-[0.99] group"
                >
                  <div className="flex flex-col text-left">
                    <span className="text-[11px] text-white/80 uppercase tracking-wider font-semibold">
                      To Pay (Cash on Delivery)
                    </span>
                    <span className="text-lg font-black leading-tight">
                      ₹{grandTotal}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <span>{isPlacing ? 'Placing order...' : 'Place Order'}</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>

                <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Pay cash when it arrives
                  </span>
                  <button
                    type="button"
                    onClick={() => dispatch(clearCart())}
                    className="hover:text-rose-600 font-semibold"
                  >
                    Empty Cart
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
