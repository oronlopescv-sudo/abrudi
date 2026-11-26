"use client";

import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "./Icons";

export default function NewsletterBand() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (email.trim() === "" || !e.currentTarget.checkValidity()) {
      setMessage("Introduza um email válido, por exemplo nome@dominio.pt.");
      setError(true);
      inputRef.current?.focus();
      return;
    }
    setEnviando(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setEmail("");
        setError(false);
        setMessage("Subscrição registada. Vai receber as novidades da ABRUDI neste email.");
      } else if (res.status === 400) {
        setMessage("Introduza um email válido, por exemplo nome@dominio.pt.");
        setError(true);
        inputRef.current?.focus();
      } else {
        setError(true);
        setMessage("Não foi possível registar agora. Tente mais tarde.");
      }
    } catch {
      setError(true);
      setMessage("Sem ligação à internet. Tente mais tarde.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="faixa" aria-label="Newsletter">
      <div className="container faixa__inner">
        <div>
          <p className="faixa__text">Materiais de construção para profissionais e particulares.</p>
          <Link className="faixa__cta" href="/produtos">
            Fazer uma encomenda <Icon name="arrow" />
          </Link>
        </div>

        <a className="faixa__logo" href="#conteudo" aria-label="Voltar ao início da página">
          <Image
            src="/logo/logo-negativa.png"
            alt="ABRUDI – Materiais de Construção"
            width={441}
            height={263}
          />
        </a>

        <form className="newsletter" noValidate onSubmit={onSubmit}>
          <h2 className="newsletter__title">Subscreva a nossa newsletter</h2>
          <div className="newsletter__row">
            <label className="sr-only" htmlFor="news-email">Email</label>
            <input
              ref={inputRef}
              id="news-email"
              type="email"
              placeholder="O seu email…"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={error || undefined}
            />
            <button className="btn btn--primary" type="submit" disabled={enviando}>Subscrever</button>
          </div>
          <p className={error ? "newsletter__msg is-error" : "newsletter__msg"} role="status" aria-live="polite">
            {message}
          </p>
        </form>
      </div>
    </section>
  );
}
