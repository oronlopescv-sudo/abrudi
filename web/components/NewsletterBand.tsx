"use client";

import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";

export default function NewsletterBand() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (email.trim() === "" || !e.currentTarget.checkValidity()) {
      setMessage("Introduza um email válido, por exemplo nome@dominio.pt.");
      setError(true);
      inputRef.current?.focus();
      return;
    }
    setEmail("");
    setError(false);
    // Sem backend: o envio real da newsletter ainda não está ligado.
    setMessage("Recebemos o seu email. O envio da newsletter ainda não está ligado.");
  }

  return (
    <section className="faixa" aria-label="Newsletter">
      <div className="container faixa__inner">
        <p className="faixa__text">Materiais de construção para profissionais e particulares.</p>

        <a className="faixa__logo" href="#inicio">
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
            <button className="btn btn--primary" type="submit">Subscrever</button>
          </div>
          <p className={error ? "newsletter__msg is-error" : "newsletter__msg"} role="status" aria-live="polite">
            {message}
          </p>
        </form>
      </div>
    </section>
  );
}
