"use client";

import { useState } from "react";
import { mesAno, diasDoMes } from "@/lib/formatos";

export type DiaRegisto = { id: number; data: string; codigo: string; tipo: string; justificacao: string | null; anexo?: string | null };

const SEMANA = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

/* Calendário mensal: cada dia mostra o estado em texto (nunca só por cor). */
export default function CalendarioFaltas({ mes, registos }: { mes: string; registos: DiaRegisto[] }) {
  const [sel, setSel] = useState<string | null>(null);
  const porData = new Map(registos.map((r) => [r.data, r]));
  const total = diasDoMes(mes);
  const primeiro = (new Date(`${mes}-01T12:00:00Z`).getUTCDay() + 6) % 7;
  const celulas: (string | null)[] = [...Array(primeiro).fill(null), ...Array.from({ length: total }, (_, i) => `${mes}-${String(i + 1).padStart(2, "0")}`)];
  while (celulas.length % 7) celulas.push(null);
  const semanas = Array.from({ length: celulas.length / 7 }, (_, i) => celulas.slice(i * 7, i * 7 + 7));
  const resumo = new Map<string, number>();
  for (const r of registos) resumo.set(r.tipo, (resumo.get(r.tipo) ?? 0) + 1);
  const escolhido = sel ? porData.get(sel) : null;

  return (
    <div className="calendario">
      {registos.length === 0 ? (
        <p className="vazio-pequeno">Sem registos de presença ou faltas em {mesAno(mes)}.</p>
      ) : (
        <ul className="calendario__resumo" aria-label={`Resumo de ${mesAno(mes)}`}>
          {[...resumo.entries()].map(([tipo, n]) => (
            <li key={tipo}><strong>{n}</strong> {tipo.toLowerCase()}</li>
          ))}
        </ul>
      )}
      <table className="calendario__grelha">
        <caption className="sr-only">Calendário de {mesAno(mes)}</caption>
        <thead>
          <tr>{SEMANA.map((d) => (<th key={d} scope="col">{d}</th>))}</tr>
        </thead>
        <tbody>
          {semanas.map((s, i) => (
            <tr key={i}>
              {s.map((d, j) => {
                if (!d) return <td key={j} className="vazio" />;
                const r = porData.get(d);
                return (
                  <td key={d} className={r ? `dia dia--${r.codigo}` : "dia"}>
                    <button type="button" onClick={() => setSel(d)} aria-pressed={sel === d} aria-label={`${Number(d.slice(8))}: ${r ? r.tipo : "sem registo"}`}>
                      <span className="dia__n">{Number(d.slice(8))}</span>
                      <span className="dia__t">{r ? r.tipo : ""}</span>
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {sel && (
        <div className="calendario__detalhe" role="status">
          <strong>{new Date(`${sel}T12:00:00Z`).toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}</strong>
          <span>{escolhido ? escolhido.tipo : "Sem registo"}</span>
          {escolhido?.justificacao && <span>Justificação: {escolhido.justificacao}</span>}
          {escolhido?.anexo && <a href={escolhido.anexo} target="_blank" rel="noopener noreferrer">Ver anexo</a>}
        </div>
      )}
      {registos.length > 0 && (
        <ul className="calendario__lista" aria-label="Registos do mês em lista">
          {registos.map((r) => (
            <li key={r.id}>
              <time dateTime={r.data}>{r.data.split("-").reverse().join("/")}</time>
              <span>{r.tipo}</span>
              {r.justificacao && <small>{r.justificacao}</small>}
              {r.anexo && <a href={r.anexo} target="_blank" rel="noopener noreferrer">Anexo</a>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
