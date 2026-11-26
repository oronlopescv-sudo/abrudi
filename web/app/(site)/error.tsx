"use client";

export default function Erro({ reset }: { reset: () => void }) {
  return (
    <div className="container pagina pagina--estreita vazio">
      <h1 className="pagina__titulo">Serviço temporariamente indisponível</h1>
      <p>Não foi possível carregar esta página. Tente de novo dentro de momentos.</p>
      <button className="btn btn--primary" type="button" onClick={reset}>Tentar de novo</button>
    </div>
  );
}
