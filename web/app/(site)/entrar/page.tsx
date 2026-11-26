import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Formulario from "@/components/ui/Formulario";
import { entrar } from "@/app/acoes/sessao";
import { utilizadorAtual } from "@/lib/sessao";
import { areaDe } from "@/lib/permissoes";
import { caminhoSeguro } from "@/lib/formulario";
import { um, type SP } from "@/lib/params";

export const instant = false;
export const metadata: Metadata = { title: "Entrar – ABRUDI", robots: { index: false } };

export default async function Entrar({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const u = await utilizadorAtual();
  if (u) redirect(areaDe(u.papel));
  const seguinte = caminhoSeguro(um(sp.seguinte), "");
  return (
    <div className="container pagina pagina--auth">
      <section className="cartao auth" aria-labelledby="t-entrar">
        <h1 id="t-entrar">Entrar</h1>
        <p className="auth__sub">Clientes, funcionários e administração.</p>
        {um(sp.redefinida) === "1" && <p className="aviso aviso--ok" role="status">Palavra-passe alterada. Já pode entrar.</p>}
        {seguinte && <p className="aviso aviso--info">Inicie sessão para continuar.</p>}
        <Formulario acao={entrar} botao="Entrar" botaoPendente="A entrar…">
          <input type="hidden" name="seguinte" value={seguinte} />
          <div className="campo">
            <label htmlFor="e-email">Email</label>
            <input id="e-email" name="email" type="email" autoComplete="username" required />
          </div>
          <div className="campo">
            <label htmlFor="e-senha">Palavra-passe</label>
            <input id="e-senha" name="senha" type="password" autoComplete="current-password" required />
          </div>
        </Formulario>
        <p className="auth__links">
          <Link href="/recuperar">Esqueceu-se da palavra-passe?</Link>
          <span>Ainda não tem conta? <Link href="/registar">Registe-se</Link></span>
        </p>
      </section>
    </div>
  );
}
