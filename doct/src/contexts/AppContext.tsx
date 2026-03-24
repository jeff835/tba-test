import { createContext, useContext, type ReactNode } from 'react';
import {
  useCartState, useFavoritesState, useAuthState,
  useProductsState, useSupplyProductsState, useMfrProductsState,
  useSampleOrdersState, useOrdersState, useBrandProductsState,
} from '@/lib/store';
import type { User, UserRole } from '@/lib/store';
import type { Product, CartItem, SupplyProduct, ManufacturerProduct, SampleOrder, Order } from '@/lib/mockData';

interface AppContextType {
  // Cart
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotalItems: number;
  cartTotalPrice: number;
  // Favorites
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  favoriteList: string[];
  // Auth
  user: User | null;
  isLoggedIn: boolean;
  login: (userData: User) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  // Products (artist merch)
  productList: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  toggleListed: (id: string) => void;
  // Supply Products
  supplyList: SupplyProduct[];
  addSupplyProduct: (product: SupplyProduct) => void;
  updateSupplyProduct: (id: string, updates: Partial<SupplyProduct>) => void;
  // Manufacturer Products
  mfrList: ManufacturerProduct[];
  addMfrProduct: (product: ManufacturerProduct) => void;
  updateMfrProduct: (id: string, updates: Partial<ManufacturerProduct>) => void;
  toggleMfrActive: (id: string) => void;
  // Sample Orders
  sampleOrderList: SampleOrder[];
  addSampleOrder: (order: SampleOrder) => void;
  updateSampleOrder: (id: string, updates: Partial<SampleOrder>) => void;
  // Orders
  orderList: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  // Brand Products
  brandList: Product[];
  addBrandProduct: (product: Product) => void;
  updateBrandProduct: (id: string, updates: Partial<Product>) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const cart = useCartState();
  const favs = useFavoritesState();
  const auth = useAuthState();
  const prods = useProductsState();
  const supply = useSupplyProductsState();
  const mfr = useMfrProductsState();
  const samples = useSampleOrdersState();
  const orders = useOrdersState();
  const brand = useBrandProductsState();

  return (
    <AppContext.Provider
      value={{
        cartItems: cart.items,
        addToCart: cart.addItem,
        removeFromCart: cart.removeItem,
        updateCartQuantity: cart.updateQuantity,
        clearCart: cart.clearCart,
        cartTotalItems: cart.totalItems,
        cartTotalPrice: cart.totalPrice,
        toggleFavorite: favs.toggleFavorite,
        isFavorite: favs.isFavorite,
        favoriteList: favs.favoriteList,
        user: auth.user,
        isLoggedIn: auth.isLoggedIn,
        login: auth.login,
        logout: auth.logout,
        switchRole: auth.switchRole,
        productList: prods.productList,
        addProduct: prods.addProduct,
        updateProduct: prods.updateProduct,
        toggleListed: prods.toggleListed,
        supplyList: supply.supplyList,
        addSupplyProduct: supply.addSupplyProduct,
        updateSupplyProduct: supply.updateSupplyProduct,
        mfrList: mfr.mfrList,
        addMfrProduct: mfr.addMfrProduct,
        updateMfrProduct: mfr.updateMfrProduct,
        toggleMfrActive: mfr.toggleMfrActive,
        sampleOrderList: samples.sampleOrderList,
        addSampleOrder: samples.addSampleOrder,
        updateSampleOrder: samples.updateSampleOrder,
        orderList: orders.orderList,
        addOrder: orders.addOrder,
        updateOrder: orders.updateOrder,
        brandList: brand.brandList,
        addBrandProduct: brand.addBrandProduct,
        updateBrandProduct: brand.updateBrandProduct,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export type { UserRole };
