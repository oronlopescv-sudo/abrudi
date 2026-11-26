import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Formulario from "@/components/ui/Formulario";
import { registar } from "@/app/acoes/sessao";
import { utilizadorAtual } from "@/lib/sessao";
import { areaDe } from "@/lib/permissoes";

export const instant = false;
export const metadata: Metadata = { title: "Criar conta – ABRUDI", robots: { index: false } };

export default async function Registar() {
  const u = await utilizadorAtual();
  if (u) redirect(areaDe(u.papel));
  return (
    <div className="container pagina pagina--auth">
      <section className="cartao auth" aria-labelledby="t-registar">
        <h1 id="t-registar">Criar conta de cliente</h1>
        <p className="auth__sub">Acompanhe as suas encomendas e documentos.</p>
        <Formulario acao={registar} botao="Criar conta" botaoPendente="A criar…">
          <div className="campo">
            <label htmlFor="r-nome">Nome completo</label>
            <input id="r-nome" name="nome" autoComplete="name" required />
          </div>
          <div className="campo">
            <label htmlFor="r-email">Email</label>
            <input id="r-email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="campo">
            <label htmlFor="r-telefone">Telefone (opcional)</label>
            <input id="r-telefone" name="telefone" type="tel" inputMode="tel" autoComplete="tel" />
          </div>
          <div className="campo">
            <label htmlFor="r-senha">Palavra-passe</label>
            <input id="r-senha" name="senha" type="password" autoComplete="new-password" minLength={8} required aria-describedby="r-senha-ajuda" />
            <small id="r-senha-ajuda" className="campo__ajuda">Pelo menos 8 caracteres.</small>
          </div>
          <div className="campo">
            <label htmlFor="r-senha2">Repetir palavra-passe</label>
            <input id="r-senha2" name="senha2" type="password" autoComplete="new-password" required />
          </div>
          <label className="caixa">
            <input type="checkbox" name="privacidade" required /> Li e aceito a <Link href="/privacidade" target="_blank">política de privacidade</Link>.
          </label>
          <label className="caixa">
            <input type="checkbox" name="marketing" /> Quero receber novidades e promoções da ABRUDI por email (pode cancelar quando quiser).
          </label>
        </Formulario>
        <p className="auth__links"><span>Já tem conta? <Link href="/entrar">Entrar</Link></span></p>
      </section>
    </div>
  );
}
