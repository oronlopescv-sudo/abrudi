"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const CART_KEY = "abrudi-carrinho";
const CART_EVENT = "abrudi-carrinho-change";

type SiteState = {
  cartCount: number;
  addToCart: () => void;
  query: string;
  setQuery: (value: string) => void;
};

const SiteContext = createContext<SiteState | null>(null);

function readCart(): number {
  try {
    return Number(window.localStorage.getItem(CART_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeCart(count: number) {
  try {
    window.localStorage.setItem(CART_KEY, String(count));
  } catch {
    /* armazenamento indisponível: o contador fica só em memória */
  }
}

// O carrinho é lido do armazenamento do navegador através de useSyncExternalStore.
// No servidor (e na hidratação inicial) o valor é 0, sem divergência com o HTML.
function subscribeCart(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CART_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CART_EVENT, onChange);
  };
}

/* Estado partilhado do site: contador do carrinho e termo de pesquisa. */
export function SiteProvider({ children }: { children: ReactNode }) {
  const cartCount = useSyncExternalStore(subscribeCart, readCart, () => 0);
  const [query, setQuery] = useState("");

  const addToCart = useCallback(() => {
    writeCart(readCart() + 1);
    window.dispatchEvent(new Event(CART_EVENT));
  }, []);

  const value = useMemo(
    () => ({ cartCount, addToCart, query, setQuery }),
    [cartCount, addToCart, query],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteState {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite tem de ser usado dentro de SiteProvider");
  return ctx;
}
