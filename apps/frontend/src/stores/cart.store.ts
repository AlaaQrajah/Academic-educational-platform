import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  itemType: "book" | "product";
  itemId: string;
  title: string;
  unitPrice: number;
  quantity: number;
  image?: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (incoming) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.itemId === incoming.itemId && i.itemType === incoming.itemType
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.itemId === incoming.itemId && i.itemType === incoming.itemType
                  ? { ...i, quantity: Math.min(20, i.quantity + 1) }
                  : i
              ),
            };
          }
          return { items: [...state.items, { ...incoming, quantity: 1 }] };
        }),
      updateQuantity: (itemId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.itemId !== itemId)
              : state.items.map((i) =>
                  i.itemId === itemId
                    ? { ...i, quantity: Math.min(20, quantity) }
                    : i
                ),
        })),
      removeItem: (itemId) =>
        set((state) => ({
          items: state.items.filter((i) => i.itemId !== itemId),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "cloudsoft-student-cart",
    }
  )
);
