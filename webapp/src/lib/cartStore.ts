import { create } from "zustand";
import { type MenuItem, formatPrice } from "@/data/menuData";

export interface CartItem {
  item: MenuItem;
  quantity: number;
  itemNote: string;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  add: (item: MenuItem) => void;
  remove: (id: string) => void;
  increment: (id: string) => void;
  decrement: (id: string) => void;
  setItemNote: (id: string, note: string) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
  total: () => number;
  totalItems: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  isOpen: false,

  add: (item: MenuItem) => {
    set((state) => {
      const existing = state.items.find((c) => c.item.id === item.id);
      if (existing) {
        return {
          items: state.items.map((c) =>
            c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
          ),
        };
      }
      return { items: [...state.items, { item, quantity: 1, itemNote: "" }] };
    });
  },

  remove: (id: string) =>
    set((state) => ({ items: state.items.filter((c) => c.item.id !== id) })),

  increment: (id: string) =>
    set((state) => ({
      items: state.items.map((c) =>
        c.item.id === id ? { ...c, quantity: c.quantity + 1 } : c
      ),
    })),

  decrement: (id: string) =>
    set((state) => ({
      items: state.items
        .map((c) =>
          c.item.id === id ? { ...c, quantity: c.quantity - 1 } : c
        )
        .filter((c) => c.quantity > 0),
    })),

  setItemNote: (id: string, note: string) =>
    set((state) => ({
      items: state.items.map((c) =>
        c.item.id === id ? { ...c, itemNote: note } : c
      ),
    })),

  clear: () => set({ items: [] }),

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),

  total: () =>
    get().items.reduce((sum, c) => sum + c.item.price * c.quantity, 0),

  totalItems: () => get().items.reduce((sum, c) => sum + c.quantity, 0),
}));

export { formatPrice };
