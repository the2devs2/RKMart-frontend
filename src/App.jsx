import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import LocationModal from './components/LocationModal';
import QuickViewModal from './components/QuickViewModal';
import LoginModal from './components/LoginModal';
import Toast from './components/Toast';
import MobileBottomNav from './components/MobileBottomNav';
import Home from './pages/Home';
import MyOrders from './pages/MyOrders';
import CategoryPage from './pages/CategoryPage';
import Wishlist from './pages/Wishlist';
import AdminApp from './pages/admin/AdminApp';
import { selectAuthToken, selectCurrentUser, selectIsAuthenticated } from './store/userSlice';
import { useGetProfileQuery } from './store/api/authApi';
import { useSearchProductsQuery, useGetCategoriesQuery } from './store/api/productApi';
import { shopApi } from './store/api/shopApi';
import { setCatalog, setCatalogError, loadWishlist, selectAllProducts, selectCatalogStatus } from './store/productsSlice';
import { syncCart } from './store/cartSlice';

// Keeps the in-memory catalog (and the saved cart's prices/stock) in step with what the admin publishes.
function useLiveCatalog() {
  const dispatch = useDispatch();
  const products = useSelector(selectAllProducts);
  const status = useSelector(selectCatalogStatus);
  const poll = { pollingInterval: 60000, refetchOnFocus: true };
  const { data: rawProducts, isError: productsFailed } = useSearchProductsQuery({ limit: 500 }, poll);
  const { data: rawCategories, isError: categoriesFailed } = useGetCategoriesQuery(undefined, poll);

  useEffect(() => {
    if (rawProducts && rawCategories) dispatch(setCatalog({ products: rawProducts, categories: rawCategories }));
  }, [rawProducts, rawCategories, dispatch]);

  useEffect(() => {
    if (productsFailed || categoriesFailed) dispatch(setCatalogError());
  }, [productsFailed, categoriesFailed, dispatch]);

  useEffect(() => {
    if (status === 'succeeded') dispatch(syncCart(products));
  }, [products, status, dispatch]);
}

function StoreLayout() {
  useLiveCatalog();
  return (
    <div className="store-theme min-h-screen flex flex-col pb-16 md:pb-0 selection:bg-rkmart-700 selection:text-white">
      <Navbar />
      <main className="flex-1 pb-12">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/orders" element={<MyOrders />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <LocationModal />
      <QuickViewModal />
      <LoginModal />
      <MobileBottomNav />
    </div>
  );
}

function App() {
  const dispatch = useDispatch();
  const token = useSelector(selectAuthToken);

  // Each account keeps its own wishlist; switch lists when someone signs in or out.
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);
  const wishlistOwner = isAuthenticated ? String(currentUser?.id ?? currentUser?.phone ?? 'guest') : 'guest';
  useEffect(() => {
    dispatch(loadWishlist(wishlistOwner));
  }, [wishlistOwner, dispatch]);

  // Load the account (role, addresses) whenever there is a signed-in token.
  useGetProfileQuery(undefined, { skip: !token });

  // Never show one account's cached orders/admin data to the next person on this browser.
  useEffect(() => {
    dispatch(shopApi.util.resetApiState());
  }, [token, dispatch]);

  return (
    <>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/*" element={<StoreLayout />} />
      </Routes>
      <Toast />
    </>
  );
}

export default App;
