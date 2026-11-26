import { lerFicheiro } from "@/lib/ficheiros";

// Fotografias públicas (produtos, categorias, anúncios). Documentos privados nunca saem por aqui.
export async function GET(_req: Request, ctx: RouteContext<"/api/imagens/[id]">) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return new Response("Não encontrado", { status: 404 });
  const f = await lerFicheiro(id).catch(() => null);
  if (!f || f.privado || !f.mime.startsWith("image/")) return new Response("Não encontrado", { status: 404 });
  return new Response(new Uint8Array(f.dados), {
    headers: {
      "Content-Type": f.mime,
      "Content-Length": String(f.tamanho),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
