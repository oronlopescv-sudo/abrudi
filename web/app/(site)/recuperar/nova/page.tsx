import type { Metadata } from "next";
import Link from "next/link";
import Formulario from "@/components/ui/Formulario";
import { redefinirSenha } from "@/app/acoes/sessao";
import { um, type SP } from "@/lib/params";

export const instant = false;
export const metadata: Metadata = { title: "Nova palavra-passe – ABRUDI", robots: { index: false } };

export default async function NovaSenha({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <div className="container pagina pagina--auth">
      <section className="cartao auth" aria-labelledby="t-nova">
        <h1 id="t-nova">Nova palavra-passe</h1>
        <Formulario acao={redefinirSenha} botao="Guardar palavra-passe">
          <input type="hidden" name="u" value={um(sp.u) ?? ""} />
          <input type="hidden" name="exp" value={um(sp.exp) ?? ""} />
          <input type="hidden" name="sig" value={um(sp.sig) ?? ""} />
          <div className="campo">
            <label htmlFor="n-senha">Nova palavra-passe</label>
            <input id="n-senha" name="senha" type="password" autoComplete="new-password" minLength={8} required />
          </div>
          <div className="campo">
            <label htmlFor="n-senha2">Repetir</label>
            <input id="n-senha2" name="senha2" type="password" autoComplete="new-password" required />
          </div>
        </Formulario>
        <p className="auth__links"><Link href="/recuperar">Pedir um novo link</Link></p>
      </section>
    </div>
  );
}
