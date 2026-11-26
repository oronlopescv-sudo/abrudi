"use client";

import { useEffect, useState } from "react";
import { useCarrinho } from "./SiteProvider";

/* Atualiza preços e retira produtos indisponíveis a partir do servidor. */
export function useCarrinhoValidado() {
  const c = useCarrinho();
  const [aviso, setAviso] = useState("");
  const [chaveValidada, setChaveValidada] = useState<string | null>(null);
  const chave = c.itens.map((i) => i.id).sort().join(",");
  const validado = !chave || chaveValidada === chave;

  useEffect(() => {
    if (!chave) return;
    let cancelado = false;
    fetch(`/api/carrinho?ids=${chave}`)
      .then((r) => r.json())
      .then((d: { ok: boolean; produtos?: { id: number; nome: string; preco: number; imagem: string | null; unidade: string | null; stock: number | null }[] }) => {
        if (cancelado || !d.ok || !d.produtos) return;
        const porId = new Map(d.produtos.map((p) => [p.id, p]));
        const atuais = c.itens;
        const novos = atuais
          .filter((i) => porId.has(i.id))
          .map((i) => {
            const p = porId.get(i.id)!;
            return { ...i, nome: p.nome, preco: p.preco, imagem: p.imagem, unidade: p.unidade };
          });
        const mudou = novos.length !== atuais.length || novos.some((n, k) => n.preco !== atuais[k]?.preco || n.nome !== atuais[k]?.nome);
        if (novos.length !== atuais.length) setAviso("Alguns produtos deixaram de estar disponíveis e foram retirados do carrinho.");
        else if (mudou) setAviso("Os preços foram atualizados.");
        if (mudou) c.atualizar(novos);
        setChaveValidada(novos.map((i) => i.id).sort().join(","));
      })
      .catch(() => setChaveValidada(chave));
    return () => {
      cancelado = true;
    };
    // valida quando a lista de produtos muda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  return { ...c, aviso, validado };
}
