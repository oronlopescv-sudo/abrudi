"use client";

import { useState } from "react";
import Image from "next/image";
import { Icon } from "./Icons";

export default function Galeria({ fotos }: { fotos: { caminho: string; alt: string }[] }) {
  const [i, setI] = useState(0);
  if (fotos.length === 0) {
    return (
      <div className="galeria galeria--vazia">
        <Icon name="box" />
        <p>Sem fotografia</p>
      </div>
    );
  }
  const atual = fotos[Math.min(i, fotos.length - 1)];
  return (
    <div className="galeria">
      <div className="galeria__principal">
        <Image src={atual.caminho} alt={atual.alt} width={560} height={420} />
      </div>
      {fotos.length > 1 && (
        <ul className="galeria__miniaturas">
          {fotos.map((f, n) => (
            <li key={f.caminho}>
              <button type="button" onClick={() => setI(n)} aria-label={`Ver fotografia ${n + 1} de ${fotos.length}`} aria-pressed={n === i}>
                <Image src={f.caminho} alt="" width={72} height={72} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
