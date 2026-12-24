import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  key: string; // `${productId}:${bundleId || 'single'}`
  productId: string;
  slug: string;
  titleFr: string;
  titleAr?: string | null;
  image: string;
  bundleId?: string | null;
  bundleLabelFr?: string | null;
  bundleLabelAr?: string | null;
  quantity: number; // number of bundles/units
  bundleUnits: number; // units per bundle (1 or 2 etc.)
  unitPriceDzd: number; // price per item/bundle
  freeStopDesk: boolean;
  freeHome: boolean;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "key" | "quantity">, qty?: number) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      openDrawer: () => set({ isOpen: true }),
      closeDrawer: () => set({ isOpen: false }),
      addItem: (item, qty = 1) => {
        const key = `${item.productId}:${item.bundleId ?? "single"}`;
        const existing = get().items.find((i) => i.key === key);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.key === key ? { ...i, quantity: i.quantity + qty } : i
            ),
            isOpen: true,
          });
        } else {
          set({
            items: [...get().items, { ...item, key, quantity: qty }],
            isOpen: true,
          });
        }
      },
      removeItem: (key) =>
        set({ items: get().items.filter((i) => i.key !== key) }),
      updateQuantity: (key, quantity) => {
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => i.key !== key) });
          return;
        }
        set({
          items: get().items.map((i) =>
            i.key === key ? { ...i, quantity } : i
          ),
        });
      },
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "outily-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export function selectCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPriceDzd * item.quantity, 0);
}

export function selectCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
