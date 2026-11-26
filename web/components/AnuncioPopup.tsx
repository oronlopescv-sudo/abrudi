"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Icon } from "./Icons";

type Anuncio = { id: number; titulo: string; texto: string | null; imagem: string | null; url: string | null; botao_texto: string | null };

/* Publicidade mostrada uma vez por visita quando o cliente abre o site. */
export default function AnuncioPopup({ anuncio }: { anuncio: Anuncio | null }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [visto, setVisto] = useState(true);
  const chave = anuncio ? `abrudi-anuncio-${anuncio.id}` : "";

  useEffect(() => {
    if (!anuncio) return;
    let ja = false;
    try {
      ja = window.sessionStorage.getItem(chave) === "1";
    } catch {
      /* sem armazenamento: mostra sempre */
    }
    if (ja) return;
    const t = window.setTimeout(() => {
      setVisto(false);
      ref.current?.showModal();
    }, 600);
    return () => window.clearTimeout(t);
  }, [anuncio, chave]);

  if (!anuncio) return null;

  function fechar() {
    try {
      window.sessionStorage.setItem(chave, "1");
    } catch {
      /* ignorar */
    }
    setVisto(true);
    ref.current?.close();
  }

  const externo = anuncio.url?.startsWith("http");
  return (
    <dialog
      ref={ref}
      className="anuncio"
      aria-labelledby="anuncio-titulo"
      data-anuncio
      onClose={() => !visto && fechar()}
      onClick={(e) => {
        if (e.target === ref.current) fechar();
      }}
    >
      <div className="anuncio__caixa">
        <button type="button" className="icone-botao anuncio__fechar" onClick={fechar} aria-label="Fechar publicidade">
          <Icon name="close" />
        </button>
        {anuncio.imagem && <Image className="anuncio__img" src={anuncio.imagem} alt="" width={720} height={400} />}
        <div className="anuncio__corpo">
          <p className="anuncio__etiqueta">Publicidade</p>
          <h2 id="anuncio-titulo">{anuncio.titulo}</h2>
          {anuncio.texto && <p>{anuncio.texto}</p>}
          {anuncio.url && (
            <a className="btn btn--primary" href={anuncio.url} onClick={fechar} {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {anuncio.botao_texto || "Saber mais"} <Icon name="arrow" />
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
