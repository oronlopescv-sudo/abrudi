"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

/* Carrinho guardado no navegador. Os preços aqui servem só para mostrar:
   na submissão, o servidor recalcula tudo a partir da base de dados. */

export type ItemCarrinho = { id: number; nome: string; preco: number; imagem: string | null; unidade: string | null; qtd: number };

const CHAVE = "abrudi-carrinho-v2";
const EVENTO = "abrudi-carrinho-mudou";
const VAZIO = "[]";

function lerBruto(): string {
  try {
    return window.localStorage.getItem(CHAVE) ?? VAZIO;
  } catch {
    return VAZIO;
  }
}

function escrever(itens: ItemCarrinho[]) {
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(itens));
  } catch {
    /* armazenamento bloqueado: o carrinho não persiste */
  }
  window.dispatchEvent(new Event(EVENTO));
}

function subscrever(aviso: () => void) {
  window.addEventListener("storage", aviso);
  window.addEventListener(EVENTO, aviso);
  return () => {
    window.removeEventListener("storage", aviso);
    window.removeEventListener(EVENTO, aviso);
  };
}

function interpretar(bruto: string): ItemCarrinho[] {
  try {
    const v = JSON.parse(bruto) as ItemCarrinho[];
    return Array.isArray(v)
      ? v.filter((i) => Number.isInteger(i?.id) && Number.isInteger(i?.qtd) && i.qtd > 0).map((i) => ({ ...i, qtd: Math.min(i.qtd, 999) }))
      : [];
  } catch {
    return [];
  }
}

type Estado = {
  itens: ItemCarrinho[];
  total: number;
  quantidade: number;
  adicionar: (item: Omit<ItemCarrinho, "qtd">, qtd?: number) => void;
  definirQtd: (id: number, qtd: number) => void;
  remover: (id: number) => void;
  limpar: () => void;
  atualizar: (itens: ItemCarrinho[]) => void;
  aberto: boolean;
  abrir: () => void;
  fechar: () => void;
};

const Contexto = createContext<Estado | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const bruto = useSyncExternalStore(subscrever, lerBruto, () => VAZIO);
  const itens = useMemo(() => interpretar(bruto), [bruto]);
  const [aberto, setAberto] = useState(false);

  const adicionar = useCallback((item: Omit<ItemCarrinho, "qtd">, qtd = 1) => {
    const atuais = interpretar(lerBruto());
    const existente = atuais.find((i) => i.id === item.id);
    if (existente) existente.qtd = Math.min(existente.qtd + qtd, 999);
    else atuais.push({ ...item, qtd: Math.min(Math.max(qtd, 1), 999) });
    escrever(atuais);
  }, []);

  const definirQtd = useCallback((id: number, qtd: number) => {
    const atuais = interpretar(lerBruto());
    escrever(qtd <= 0 ? atuais.filter((i) => i.id !== id) : atuais.map((i) => (i.id === id ? { ...i, qtd: Math.min(qtd, 999) } : i)));
  }, []);

  const remover = useCallback((id: number) => escrever(interpretar(lerBruto()).filter((i) => i.id !== id)), []);
  const limpar = useCallback(() => escrever([]), []);
  const atualizar = useCallback((novos: ItemCarrinho[]) => escrever(novos), []);

  const valor = useMemo<Estado>(
    () => ({
      itens,
      total: itens.reduce((s, i) => s + i.preco * i.qtd, 0),
      quantidade: itens.reduce((s, i) => s + i.qtd, 0),
      adicionar,
      definirQtd,
      remover,
      limpar,
      atualizar,
      aberto,
      abrir: () => setAberto(true),
      fechar: () => setAberto(false),
    }),
    [itens, adicionar, definirQtd, remover, limpar, atualizar, aberto]
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useCarrinho(): Estado {
  const c = useContext(Contexto);
  if (!c) throw new Error("useCarrinho tem de ser usado dentro de SiteProvider");
  return c;
}
