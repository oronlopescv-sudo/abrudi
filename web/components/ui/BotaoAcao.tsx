"use client";

import { useState, useTransition, type ReactNode } from "react";
import type { EstadoAcao } from "@/lib/formulario";

type Props = {
  acao: () => Promise<EstadoAcao>;
  children: ReactNode;
  confirmar?: string;
  risco?: boolean;
  className?: string;
};

/* Botão que chama uma Server Action (com confirmação opcional para ações destrutivas). */
export default function BotaoAcao({ acao, children, confirmar, risco, className }: Props) {
  const [pendente, iniciar] = useTransition();
  const [estado, setEstado] = useState<EstadoAcao>(null);

  function clicar() {
    if (confirmar && !window.confirm(confirmar)) return;
    iniciar(async () => {
      try {
        setEstado(await acao());
      } catch (e) {
        // redirect() é tratado pelo Next (navega); outros erros mostram-se.
        if ((e as { digest?: string })?.digest?.startsWith("NEXT_REDIRECT")) return;
        setEstado({ ok: false, mensagem: "Não foi possível concluir. Atualize a página e tente de novo." });
      }
    });
  }

  return (
    <span className="botao-acao">
      <button type="button" className={`btn btn--pequeno ${risco ? "btn--risco" : "btn--neutro"} ${className ?? ""}`} onClick={clicar} disabled={pendente}>
        {pendente ? "Aguarde…" : children}
      </button>
      {estado && (
        <span className={estado.ok ? "aviso-curto aviso-curto--ok" : "aviso-curto aviso-curto--erro"} role={estado.ok ? "status" : "alert"}>
          {estado.mensagem}
        </span>
      )}
    </span>
  );
}
