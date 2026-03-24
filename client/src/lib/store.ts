// ============================================================
// TBA Art Merch Platform — Global Store (v4)
// Full state management with localStorage persistence for auth
// ============================================================
import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import type { Product, CartItem, SupplyProduct, ManufacturerProduct, SampleOrder, Order } from './mockData';
import { products as initialProducts, supplyProducts as initialSupplyProducts, manufacturerProducts as initialMfrProducts, sampleOrders as initialSampleOrders, mockOrders as initialOrders, brandProducts as initialBrandProducts } from './mockData';

export type UserRole = 'consumer' | 'artist' | 'brand' | 'supplier' | 'manufacturer';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
}

// Helper: localStorage
function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function saveJSON(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// ---- Cart ----
export function useCartState() {
  const [items, setItems] = useState<CartItem[]>(() => loadJSON('tba_cart', []));

  useEffect(() => { saveJSON('tba_cart', items); }, [items]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === product.id);
      if (existing) {
        return prev.map(i =>
          i.productId === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { productId: product.id, quantity, product }];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems(prev => prev.filter(i => i.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems(prev => prev.filter(i => i.productId !== productId));
    } else {
      setItems(prev => prev.map(i => (i.productId === productId ? { ...i, quantity } : i)));
    }
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  const totalPrice = useMemo(() => items.reduce((s, i) => s + i.product.price * i.quantity, 0), [items]);

  return { items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice };
}

// ---- Favorites ----
export function useFavoritesState() {
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set(loadJSON<string[]>('tba_favs', [])));

  useEffect(() => { saveJSON('tba_favs', Array.from(favoriteIds)); }, [favoriteIds]);

  const toggleFavorite = useCallback((productId: string) => {
    setFavoriteIds(prev => {
      const next = new Set(prev);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  }, []);

  const isFavorite = useCallback((productId: string) => favoriteIds.has(productId), [favoriteIds]);
  const favoriteList = useMemo(() => Array.from(favoriteIds), [favoriteIds]);

  return { toggleFavorite, isFavorite, favoriteList };
}

// ---- Auth (persisted) ----
export function useAuthState() {
  const [user, setUser] = useState<User | null>(() => loadJSON('tba_user', null));
  const skipPersist = useRef(false);

  useEffect(() => {
    if (skipPersist.current) {
      skipPersist.current = false;
      return;
    }
    if (user) saveJSON('tba_user', user);
  }, [user]);

  const login = useCallback((userData: User) => {
    skipPersist.current = false;
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    skipPersist.current = true;
    localStorage.removeItem('tba_user');
    setUser(null);
  }, []);

  const isLoggedIn = user !== null;
  const switchRole = useCallback((role: UserRole) => {
    if (user) setUser({ ...user, role });
  }, [user]);

  return { user, isLoggedIn, login, logout, switchRole };
}

// ---- Products (Artist merch products) ----
export function useProductsState() {
  const [productList, setProductList] = useState<Product[]>(() => loadJSON('tba_products', initialProducts));

  useEffect(() => { saveJSON('tba_products', productList); }, [productList]);

  const addProduct = useCallback((product: Product) => {
    setProductList(prev => [product, ...prev]);
  }, []);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProductList(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const toggleListed = useCallback((id: string) => {
    setProductList(prev => prev.map(p => p.id === id ? { ...p, isListed: !(p.isListed !== false) } : p));
  }, []);

  return { productList, addProduct, updateProduct, toggleListed };
}

// ---- Supply Products (Supplier) ----
export function useSupplyProductsState() {
  const [supplyList, setSupplyList] = useState<SupplyProduct[]>(() => loadJSON('tba_supply', initialSupplyProducts));

  useEffect(() => { saveJSON('tba_supply', supplyList); }, [supplyList]);

  const addSupplyProduct = useCallback((product: SupplyProduct) => {
    setSupplyList(prev => [product, ...prev]);
  }, []);

  const updateSupplyProduct = useCallback((id: string, updates: Partial<SupplyProduct>) => {
    setSupplyList(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  return { supplyList, addSupplyProduct, updateSupplyProduct };
}

// ---- Manufacturer Products (素體) ----
export function useMfrProductsState() {
  const [mfrList, setMfrList] = useState<ManufacturerProduct[]>(() => loadJSON('tba_mfr', initialMfrProducts));

  useEffect(() => { saveJSON('tba_mfr', mfrList); }, [mfrList]);

  const addMfrProduct = useCallback((product: ManufacturerProduct) => {
    setMfrList(prev => [product, ...prev]);
  }, []);

  const updateMfrProduct = useCallback((id: string, updates: Partial<ManufacturerProduct>) => {
    setMfrList(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const toggleMfrActive = useCallback((id: string) => {
    setMfrList(prev => prev.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p));
  }, []);

  return { mfrList, addMfrProduct, updateMfrProduct, toggleMfrActive };
}

// ---- Sample Orders ----
export function useSampleOrdersState() {
  const [sampleOrderList, setSampleOrderList] = useState<SampleOrder[]>(() => loadJSON('tba_samples', initialSampleOrders));

  useEffect(() => { saveJSON('tba_samples', sampleOrderList); }, [sampleOrderList]);

  const addSampleOrder = useCallback((order: SampleOrder) => {
    setSampleOrderList(prev => [order, ...prev]);
  }, []);

  const updateSampleOrder = useCallback((id: string, updates: Partial<SampleOrder>) => {
    setSampleOrderList(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
  }, []);

  return { sampleOrderList, addSampleOrder, updateSampleOrder };
}

// ---- Orders ----
export function useOrdersState() {
  const [orderList, setOrderList] = useState<Order[]>(() => loadJSON('tba_orders', initialOrders));

  useEffect(() => { saveJSON('tba_orders', orderList); }, [orderList]);

  const addOrder = useCallback((order: Order) => {
    setOrderList(prev => [order, ...prev]);
  }, []);

  const updateOrder = useCallback((id: string, updates: Partial<Order>) => {
    setOrderList(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
  }, []);

  return { orderList, addOrder, updateOrder };
}

// ---- Brand Products ----
export function useBrandProductsState() {
  const [brandList, setBrandList] = useState<Product[]>(() => loadJSON('tba_brand', initialBrandProducts));

  useEffect(() => { saveJSON('tba_brand', brandList); }, [brandList]);

  const addBrandProduct = useCallback((product: Product) => {
    setBrandList(prev => [product, ...prev]);
  }, []);

  const updateBrandProduct = useCallback((id: string, updates: Partial<Product>) => {
    setBrandList(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  return { brandList, addBrandProduct, updateBrandProduct };
}
