"use client";

import { useState, type FormEvent } from "react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setOcupado(true);
    setErro("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      if (res.ok) {
        window.location.reload();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (data.error === "muitas-tentativas") setErro("Muitas tentativas. Aguarde 10 minutos.");
      else if (data.error === "sem-admin-env") setErro("ADMIN_SENHA não está definida no servidor.");
      else setErro("Credenciais inválidas.");
    } catch {
      setErro("Rede indisponível. Tente novamente.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="admin-login">
      <form className="admin-login__card" onSubmit={submit}>
        <p className="admin-login__marca">ABRUDI — Materiais de Construção</p>
        <h1>Painel de administração</h1>
        <label htmlFor="admin-email">Email</label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <label htmlFor="admin-senha">Senha</label>
        <input
          id="admin-senha"
          type="password"
          autoComplete="current-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
        />
        <button className="btn btn--primary" type="submit" disabled={ocupado}>
          {ocupado ? "A entrar…" : "Entrar"}
        </button>
        {erro && <p className="admin-erro" role="alert">{erro}</p>}
      </form>
    </main>
  );
}
