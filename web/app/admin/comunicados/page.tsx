import Cabecalho from "@/components/painel/Cabecalho";
import Formulario from "@/components/ui/Formulario";
import { enviarComunicado } from "@/app/acoes/admin-rh";
import { exigirModulo } from "@/lib/sessao";
import { listarComunicados } from "@/lib/dados/rh";
import { dataHora } from "@/lib/formatos";

export const instant = false;

export default async function Comunicados() {
  await exigirModulo("comunicados", "/admin/comunicados");
  const lista = await listarComunicados();
  return (
    <>
      <Cabecalho titulo="Comunicados internos" sub="Ficam no portal de todos os colaboradores e, se escolher, seguem por email." />
      <section className="cartao" aria-labelledby="t-com">
        <h2 id="t-com">Novo comunicado</h2>
        <Formulario acao={enviarComunicado} botao="Publicar comunicado" botaoPendente="A publicar…" limparAoGuardar confirmar="Publicar este comunicado para todos os colaboradores?">
          <div className="campo"><label htmlFor="cm-titulo">Título *</label><input id="cm-titulo" name="titulo" required /></div>
          <div className="campo"><label htmlFor="cm-texto">Texto *</label><textarea id="cm-texto" name="texto" rows={6} required /></div>
          <label className="caixa"><input type="checkbox" name="email" defaultChecked /> Enviar também por email</label>
        </Formulario>
      </section>
      <section className="cartao" aria-labelledby="t-hist-com">
        <h2 id="t-hist-com">Histórico</h2>
        {lista.length === 0 ? <p className="vazio-pequeno">Nenhum comunicado.</p> : (
          <ul className="lista-simples">
            {lista.map((c) => (
              <li key={c.id}>
                <strong>{c.titulo}</strong>
                <span>{dataHora(c.criado)}{c.autor ? ` · ${c.autor}` : ""}</span>
                <span>email: {c.enviados} aceite(s), {c.falhas} falha(s)</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
