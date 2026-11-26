"use client";

import { Icon } from "../Icons";

export default function BotaoImprimir({ texto = "Imprimir / PDF" }: { texto?: string }) {
  return (
    <button type="button" className="btn btn--contorno" onClick={() => window.print()}>
      <Icon name="download" /> {texto}
    </button>
  );
}
