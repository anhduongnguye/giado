"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const MAX_CART_ITEM_QUANTITY = 99;
export const MAX_CART_ITEM_COUNT = 50;

const storageKey = "gia-do-cart-v1";
const productSlugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export type CartItem = {
  productSlug: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  cartCount: number;
  addItem: (productSlug: string, quantity?: number) => boolean;
  ensureItem: (productSlug: string) => boolean;
  setQuantity: (productSlug: string, quantity: number) => void;
  removeItem: (productSlug: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function parseCart(value: string | null): CartItem[] {
  if (!value) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];

    const items = new Map<string, number>();
    for (const entry of parsed) {
      if (
        !entry ||
        typeof entry !== "object" ||
        typeof entry.productSlug !== "string" ||
        !productSlugPattern.test(entry.productSlug) ||
        !Number.isSafeInteger(entry.quantity) ||
        entry.quantity < 1 ||
        entry.quantity > MAX_CART_ITEM_QUANTITY
      ) {
        continue;
      }
      items.set(entry.productSlug, entry.quantity);
      if (items.size >= MAX_CART_ITEM_COUNT) break;
    }

    return Array.from(items, ([productSlug, quantity]) => ({
      productSlug,
      quantity,
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const itemsRef = useRef(items);
  const hydratedRef = useRef(false);

  useEffect(() => {
    let stored: CartItem[] = [];
    try {
      stored = parseCart(window.localStorage.getItem(storageKey));
    } catch {
      stored = [];
    }

    itemsRef.current = stored;
    setItems(stored);
    hydratedRef.current = true;
    setHydrated(true);

    function syncFromOtherTab(event: StorageEvent) {
      if (event.key !== storageKey) return;
      const next = parseCart(event.newValue);
      itemsRef.current = next;
      setItems(next);
    }

    window.addEventListener("storage", syncFromOtherTab);
    return () => window.removeEventListener("storage", syncFromOtherTab);
  }, []);

  const updateItems = useCallback((next: CartItem[]) => {
    itemsRef.current = next;
    setItems(next);
    if (!hydratedRef.current) return;

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Keep the in-memory cart usable when browser storage is unavailable.
    }
  }, []);

  const addItem = useCallback(
    (productSlug: string, quantity = 1) => {
      if (
        !productSlugPattern.test(productSlug) ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1
      ) {
        return false;
      }

      const current = itemsRef.current;
      const existing = current.find((item) => item.productSlug === productSlug);
      if (existing && existing.quantity + quantity > MAX_CART_ITEM_QUANTITY) {
        return false;
      }
      if (!existing && current.length >= MAX_CART_ITEM_COUNT) return false;

      updateItems(
        existing
          ? current.map((item) =>
              item.productSlug === productSlug
                ? { ...item, quantity: item.quantity + quantity }
                : item,
            )
          : [...current, { productSlug, quantity }],
      );
      return true;
    },
    [updateItems],
  );

  const ensureItem = useCallback(
    (productSlug: string) => {
      if (itemsRef.current.some((item) => item.productSlug === productSlug)) {
        return true;
      }
      return addItem(productSlug);
    },
    [addItem],
  );

  const setQuantity = useCallback(
    (productSlug: string, quantity: number) => {
      if (!Number.isSafeInteger(quantity)) return;
      const safeQuantity = Math.max(
        1,
        Math.min(MAX_CART_ITEM_QUANTITY, quantity),
      );
      updateItems(
        itemsRef.current.map((item) =>
          item.productSlug === productSlug
            ? { ...item, quantity: safeQuantity }
            : item,
        ),
      );
    },
    [updateItems],
  );

  const removeItem = useCallback(
    (productSlug: string) => {
      updateItems(
        itemsRef.current.filter((item) => item.productSlug !== productSlug),
      );
    },
    [updateItems],
  );

  const clearCart = useCallback(() => updateItems([]), [updateItems]);

  const value = useMemo(
    () => ({
      items,
      hydrated,
      cartCount: items.reduce((sum, item) => sum + item.quantity, 0),
      addItem,
      ensureItem,
      setQuantity,
      removeItem,
      clearCart,
    }),
    [items, hydrated, addItem, ensureItem, setQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
