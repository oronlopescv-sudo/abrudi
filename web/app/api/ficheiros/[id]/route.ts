import { lerFicheiro, linkValido, nomeSeguro } from "@/lib/ficheiros";
import { anexoDeFalta, documentoPorFicheiro, reciboPorFicheiro } from "@/lib/dados/rh";
import { auditar } from "@/lib/dados/auditoria";
import { utilizadorAtual } from "@/lib/sessao";
import { eColaborador, pode } from "@/lib/permissoes";

// Documentos privados: exige sessão, link temporário assinado para essa sessão
// e direito de acesso verificado de novo na base de dados.
export async function GET(req: Request, ctx: RouteContext<"/api/ficheiros/[id]">) {
  const id = Number((await ctx.params).id);
  const url = new URL(req.url);
  const uid = Number(url.searchParams.get("u"));
  const exp = Number(url.searchParams.get("exp"));
  const sig = url.searchParams.get("sig") ?? "";
  const u = await utilizadorAtual();
  if (!u) return new Response("Inicie sessão para abrir este documento.", { status: 401 });
  if (!Number.isInteger(id) || u.id !== uid || !linkValido(id, uid, exp, sig)) {
    return new Response("Link expirado ou inválido. Volte à página e abra o documento de novo.", { status: 403 });
  }

  let permitido = false;
  let tipo = "documento";
  const recibo = await reciboPorFicheiro(id);
  if (recibo) {
    tipo = "recibo";
    permitido = recibo.utilizador_id === u.id || pode(u.papel, "recibos");
  } else {
    const doc = await documentoPorFicheiro(id);
    if (doc) {
      permitido = doc.utilizador_id === u.id || (doc.utilizador_id === null && eColaborador(u.papel)) || pode(u.papel, "documentos");
    } else {
      const falta = await anexoDeFalta(id);
      if (falta) {
        tipo = "anexo-falta";
        permitido = falta.utilizador_id === u.id || pode(u.papel, "faltas");
      }
    }
  }
  if (!permitido) return new Response("Sem acesso a este documento.", { status: 403 });

  const f = await lerFicheiro(id);
  if (!f) return new Response("Não encontrado", { status: 404 });
  if (tipo !== "documento") await auditar(u.id, "ficheiro.descarregar", tipo, id, null, req.headers.get("x-forwarded-for"));
  return new Response(new Uint8Array(f.dados), {
    headers: {
      "Content-Type": f.mime,
      "Content-Disposition": `inline; filename="${nomeSeguro(f.nome)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
