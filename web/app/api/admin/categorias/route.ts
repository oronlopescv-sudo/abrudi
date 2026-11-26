import { NextResponse } from "next/server";
import { sessaoDeReq } from "@/lib/auth";
import { listarCategorias, criarCategoria, atualizarCategoria } from "@/lib/db";

function semSessao() {
  return NextResponse.json({ ok: false, error: "sessao" }, { status: 401 });
}

function slugDe(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(req: Request) {
  const sess = sessaoDeReq(req);
  if (!sess || sess.papel !== "admin") return semSessao();
  const dados = await listarCategorias();
  return NextResponse.json({ ok: !!dados, categorias: dados ?? [] });
}

export async function POST(req: Request) {
  const sess = sessaoDeReq(req);
  if (!sess || sess.papel !== "admin") return semSessao();
  const body = (await req.json().catch(() => ({}))) as {
    slug?: string;
    label?: string;
    icon?: string;
    imagePath?: string;
  };
  const label = String(body?.label ?? "").trim();
  if (!label) return NextResponse.json({ ok: false, error: "label-obrigatorio" }, { status: 400 });
  const slug = slugDe(String(body?.slug ?? "") || label);
  if (!slug) return NextResponse.json({ ok: false, error: "slug-invalido" }, { status: 400 });
  const r = await criarCategoria({
    slug,
    label,
    icon: String(body?.icon ?? "").trim() || undefined,
    imagePath: String(body?.imagePath ?? "").trim() || undefined,
  });
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}

export async function PUT(req: Request) {
  const sess = sessaoDeReq(req);
  if (!sess || sess.papel !== "admin") return semSessao();
  const body = (await req.json().catch(() => ({}))) as {
    id?: number;
    slug?: string;
    label?: string;
    icon?: string;
    imagePath?: string;
  };
  const id = Number(body?.id);
  if (!id) return NextResponse.json({ ok: false, error: "id" }, { status: 400 });
  const r = await atualizarCategoria(id, {
    slug: String(body?.slug ?? "").trim() || undefined,
    label: String(body?.label ?? "").trim() || undefined,
    icon: String(body?.icon ?? "").trim() || undefined,
    imagePath: String(body?.imagePath ?? "").trim() || undefined,
  });
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
