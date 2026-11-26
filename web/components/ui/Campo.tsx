import type { ReactNode } from "react";

/* Campo com etiqueta e ajuda ligadas por id (acessibilidade). */
export default function Campo({ id, rotulo, ajuda, children, largo }: { id: string; rotulo: string; ajuda?: string; children: ReactNode; largo?: boolean }) {
  return (
    <div className={largo ? "campo campo--largo" : "campo"}>
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {ajuda && (
        <small id={`${id}-ajuda`} className="campo__ajuda">
          {ajuda}
        </small>
      )}
    </div>
  );
}
