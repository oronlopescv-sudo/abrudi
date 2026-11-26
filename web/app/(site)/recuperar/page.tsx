import type { Metadata } from "next";
import Link from "next/link";
import Formulario from "@/components/ui/Formulario";
import { pedirRecuperacao } from "@/app/acoes/sessao";

export const metadata: Metadata = { title: "Recuperar palavra-passe – ABRUDI", robots: { index: false } };

export default function Recuperar() {
  return (
    <div className="container pagina pagina--auth">
      <section className="cartao auth" aria-labelledby="t-rec">
        <h1 id="t-rec">Recuperar palavra-passe</h1>
        <p className="auth__sub">Enviamos um link para definir uma nova palavra-passe.</p>
        <Formulario acao={pedirRecuperacao} botao="Enviar link" botaoPendente="A enviar…">
          <div className="campo">
            <label htmlFor="rc-email">Email da conta</label>
            <input id="rc-email" name="email" type="email" autoComplete="email" required />
          </div>
        </Formulario>
        <p className="auth__links"><Link href="/entrar">← Voltar a entrar</Link></p>
      </section>
    </div>
  );
}
