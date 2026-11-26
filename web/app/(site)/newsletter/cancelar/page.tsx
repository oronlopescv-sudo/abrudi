import type { Metadata } from "next";
import Formulario from "@/components/ui/Formulario";
import { cancelarNewsletter } from "@/app/acoes/loja";
import { um, type SP } from "@/lib/params";

export const instant = false;
export const metadata: Metadata = { title: "Cancelar publicidade – ABRUDI", robots: { index: false } };

export default async function Cancelar({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const email = um(sp.e) ?? "";
  return (
    <div className="container pagina pagina--auth">
      <section className="cartao auth" aria-labelledby="t-canc">
        <h1 id="t-canc">Deixar de receber publicidade</h1>
        <p className="auth__sub">{email ? `Email: ${email}` : "Use o link do email que recebeu."}</p>
        <Formulario acao={cancelarNewsletter} botao="Confirmar cancelamento" botaoPendente="A cancelar…">
          <input type="hidden" name="e" value={email} />
          <input type="hidden" name="t" value={um(sp.t) ?? ""} />
        </Formulario>
      </section>
    </div>
  );
}
