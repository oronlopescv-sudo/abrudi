"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import type { EstadoAcao } from "@/lib/formulario";

type Props = {
  acao: (prev: EstadoAcao, fd: FormData) => Promise<EstadoAcao>;
  children: ReactNode;
  botao: string;
  botaoPendente?: string;
  className?: string;
  limparAoGuardar?: boolean;
  confirmar?: string;
  extraBotoes?: ReactNode;
};

/* Formulário ligado a uma Server Action: mostra estado pendente e a mensagem de sucesso ou erro.
   Não limpa os campos quando há erro, para o utilizador corrigir. */
export default function Formulario({ acao, children, botao, botaoPendente, className, limparAoGuardar, confirmar, extraBotoes }: Props) {
  const [estado, executar, pendente] = useActionState(acao, null);
  const ref = useRef<HTMLFormElement>(null);
  const avisoRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!estado) return;
    if (estado.ok && limparAoGuardar) ref.current?.reset();
    avisoRef.current?.focus();
  }, [estado, limparAoGuardar]);

  function submeter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (confirmar && !window.confirm(confirmar)) return;
    const fd = new FormData(e.currentTarget);
    startTransition(() => executar(fd));
  }

  return (
    <form ref={ref} className={className ? `form ${className}` : "form"} onSubmit={submeter} noValidate>
      {children}
      <div className="form__acoes">
        <button className="btn btn--primary" type="submit" disabled={pendente}>
          {pendente ? botaoPendente ?? "A guardar…" : botao}
        </button>
        {extraBotoes}
      </div>
      {estado && (
        <p ref={avisoRef} tabIndex={-1} className={estado.ok ? "aviso aviso--ok" : "aviso aviso--erro"} role={estado.ok ? "status" : "alert"}>
          {estado.mensagem}
        </p>
      )}
    </form>
  );
}
