import type { ReactNode } from "react";

export default function Cabecalho({ titulo, sub, acoes }: { titulo: string; sub?: string; acoes?: ReactNode }) {
  return (
    <div className="pcab">
      <div>
        <h1>{titulo}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {acoes && <div className="pcab__acoes">{acoes}</div>}
    </div>
  );
}
