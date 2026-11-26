"use client";

import { useEffect, useState } from "react";

type Categoria = {
  id: number;
  slug: string;
  label: string;
  icon: string | null;
  image_path: string | null;
};

type Utilizador = {
  id: number;
  nome: string;
  email: string;
  papel: "admin" | "funcionario";
  ativo: boolean;
  criado: string;
};

type Comunicado = {
  id: number;
  titulo: string;
  enviados: number;
  falhas: number;
  criado: string;
};

const ICONES = ["house", "bricks", "roller", "wrench", "pipe", "plug", "tiles", "building", "people", "award"];
const IMAGENS = [
  "/img/cat-argamassas.jpg",
  "/img/cat-blocos.jpg",
  "/img/cat-tintas.jpg",
  "/img/cat-ferramentas.jpg",
  "/img/cat-canalizacao.jpg",
  "/img/cat-eletrico.jpg",
  "/img/cat-revestimentos.jpg",
  "/img/cat-placeholder.jpg",
];

type Aviso = { texto: string; tipo: "ok" | "erro" };

function formataData(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().slice(0, 16).replace("T", " ") + " UTC";
}

export default function AdminPainel({ eu }: { eu: { nome: string; email: string } }) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [utilizadores, setUtilizadores] = useState<Utilizador[]>([]);
  const [comunicados, setComunicados] = useState<Comunicado[]>([]);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  // Categorias
  const [catId, setCatId] = useState<number | null>(null);
  const [catLabel, setCatLabel] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catIcon, setCatIcon] = useState("");
  const [catImg, setCatImg] = useState("");

  // Utilizadores
  const [uNome, setUNome] = useState("");
  const [uEmail, setUEmail] = useState("");
  const [uPapel, setUPapel] = useState<"admin" | "funcionario">("funcionario");
  const [uSenha, setUSenha] = useState("");

  // Comunicados
  const [cTitulo, setCTitulo] = useState("");
  const [cTexto, setCTexto] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function carrega() {
    try {
      const [rc, ru, rd] = await Promise.all([
        fetch("/api/admin/categorias", { cache: "no-store" }),
        fetch("/api/admin/utilizadores", { cache: "no-store" }),
        fetch("/api/admin/comunicados", { cache: "no-store" }),
      ]);
      const dc = (await rc.json().catch(() => ({}))) as { categorias?: Categoria[] };
      const du = (await ru.json().catch(() => ({}))) as { utilizadores?: Utilizador[] };
      const dd = (await rd.json().catch(() => ({}))) as { comunicados?: Comunicado[] };
      setCategorias(dc.categorias ?? []);
      setUtilizadores(du.utilizadores ?? []);
      setComunicados(dd.comunicados ?? []);
    } catch {
      setAviso({ texto: "Não consegui carregar os dados.", tipo: "erro" });
    }
  }

  useEffect(() => { carrega(); }, []);

  function editaCategoria(c: Categoria) {
    setCatId(c.id);
    setCatLabel(c.label);
    setCatSlug(c.slug);
    setCatIcon(c.icon ?? "");
    setCatImg(c.image_path ?? "");
    document.getElementById("form-categorias")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function limpaCategoria() {
    setCatId(null);
    setCatLabel("");
    setCatSlug("");
    setCatIcon("");
    setCatImg("");
  }

  async function guardaCategoria() {
    setOcupado(true);
    setAviso(null);
    try {
      const res = await fetch("/api/admin/categorias", {
        method: catId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: catId ?? undefined,
          slug: catSlug,
          label: catLabel,
          icon: catIcon,
          imagePath: catImg,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; erro?: string };
      if (res.ok && data.ok) {
        setAviso({ texto: catId ? "Categoria atualizada." : "Categoria criada.", tipo: "ok" });
        limpaCategoria();
        await carrega();
      } else {
        const textos: Record<string, string> = {
          "slug-existe": "Esse identificador (slug) já existe.",
          "label-obrigatorio": "Falta o nome (label).",
          "nao-existe": "Não existe — recarregue a página.",
        };
        setAviso({ texto: textos[data.erro ?? ""] ?? "Não foi possível guardar.", tipo: "erro" });
      }
    } catch {
      setAviso({ texto: "Rede indisponível.", tipo: "erro" });
    } finally {
      setOcupado(false);
    }
  }

  async function apagaCategoria(id: number) {
    if (!window.confirm("Apagar esta categoria? (não é possível se tiver produtos)")) return;
    setOcupado(true);
    try {
      const res = await fetch("/api/admin/categorias-apagar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; erro?: string };
      if (res.ok && data.ok) {
        setAviso({ texto: "Categoria apagada.", tipo: "ok" });
      } else {
        const textos: Record<string, string> = {
          "tem-produtos": "Tem produtos associados — mova-os primeiro.",
          "nao-existe": "Já não existia.",
        };
        setAviso({ texto: textos[data.erro ?? ""] ?? "Não foi possível apagar.", tipo: "erro" });
      }
      await carrega();
    } finally {
      setOcupado(false);
    }
  }

  async function criaUtilizador() {
    setOcupado(true);
    setAviso(null);
    try {
      const res = await fetch("/api/admin/utilizadores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: uNome, email: uEmail, papel: uPapel, senha: uSenha }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean; erro?: string; emailEnviado?: boolean; senha?: string; motivo?: string;
      };
      if (res.ok && data.ok) {
        if (data.emailEnviado) {
          setAviso({ texto: `Conta criada. Credenciais enviadas por email para ${uEmail}.`, tipo: "ok" });
        } else {
          setAviso({
            texto: `Conta criada. Email NÃO enviado (${data.motivo ?? "sem-chave"}). Passe provisória: ${data.senha ?? "?"} — anote e passe ao ${papelTexto(uPapel)}.`,
            tipo: "erro",
          });
        }
        setUNome(""); setUEmail(""); setUSenha("");
        await carrega();
      } else {
        const textos: Record<string, string> = {
          "email-existe": "Esse email já tem conta.",
          "dados-invalidos": "Nome ou email inválidos.",
          "senha-curta": "A senha precisa de 5+ caracteres.",
        };
        setAviso({ texto: textos[data.erro ?? ""] ?? "Não foi possível criar a conta.", tipo: "erro" });
      }
    } catch {
      setAviso({ texto: "Rede indisponível.", tipo: "erro" });
    } finally {
      setOcupado(false);
    }
  }

  async function apagaUtilizador(id: number) {
    if (!window.confirm("Apagar esta conta?")) return;
    setOcupado(true);
    try {
      const res = await fetch("/api/admin/utilizadores-apagar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; erro?: string };
      if (res.ok && data.ok) {
        setAviso({ texto: "Conta apagada.", tipo: "ok" });
      } else {
        const textos: Record<string, string> = {
          "propria-conta": "Não pode apagar a sua própria conta aqui.",
          "ultimo-admin": "Não pode apagar o último admin.",
          "nao-existe": "Já não existia.",
        };
        setAviso({ texto: textos[data.erro ?? ""] ?? "Não foi possível apagar.", tipo: "erro" });
      }
      await carrega();
    } finally {
      setOcupado(false);
    }
  }

  async function enviaComunicado() {
    if (!window.confirm("Enviar comunicado por email aos trabalhadores?")) return;
    setOcupado(true);
    setAviso(null);
    try {
      const res = await fetch("/api/admin/comunicados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titulo: cTitulo, texto: cTexto }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean; enviados?: number; falhas?: number; motivo?: string; error?: string; semDestinatarios?: boolean;
      };
      if (data.motivo === "sem-chave") {
        setAviso({ texto: "Registado, mas email NÃO enviado — falta a chave Resend (RESEND_API_KEY) no servidor.", tipo: "erro" });
      } else if (data.semDestinatarios) {
        setAviso({ texto: "Ficou gravado no histórico, mas não há funcionários para receber.", tipo: "ok" });
      } else if (res.ok && data.ok) {
        setAviso({ texto: `Comunicado enviado: ${data.enviados ?? 0} ok, ${data.falhas ?? 0} falhados.`, tipo: "ok" });
      } else {
        setAviso({ texto: "Não foi possível enviar.", tipo: "erro" });
      }
      setCTitulo(""); setCTexto("");
      await carrega();
    } finally {
      setOcupado(false);
    }
  }

  function papelTexto(p: "admin" | "funcionario"): string {
    return p === "admin" ? "admin" : "funcionário";
  }

  async function sair() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    window.location.reload();
  }

  return (
    <main className="admin">
      <header className="admin__topo">
        <div>
          <p className="admin__marca">ABRUDI — Materiais de Construção</p>
          <h1>Painel de administração</h1>
          <p className="admin__eu">Sessão: <strong>{eu.nome}</strong> ({eu.email})</p>
        </div>
        <div className="admin__topo-acoes">
          <a className="btn btn--ghost" href="/">Ver site</a>
          <button className="btn btn--ghost" type="button" onClick={sair}>Sair</button>
        </div>
      </header>

      {aviso && (
        <p className={aviso.tipo === "erro" ? "admin-erro" : "admin-ok"} role="status" aria-live="polite">
          {aviso.texto}
        </p>
      )}

      {/* Categorias */}
      <section className="admin-card" id="form-categorias" aria-labelledby="t-categorias">
        <h2 id="t-categorias">Categorias</h2>
        <div className="admin-form">
          <label htmlFor="cat-label">Nome (label)</label>
          <input id="cat-label" value={catLabel} onChange={(e) => setCatLabel(e.target.value)} placeholder="Ex.: Cimento e argamassas" />
          <label htmlFor="cat-slug">Identificador (slug, vazio = derivado do nome)</label>
          <input id="cat-slug" value={catSlug} onChange={(e) => setCatSlug(e.target.value)} placeholder="argamassas" />
          <label htmlFor="cat-icon">Ícone</label>
          <select id="cat-icon" value={catIcon} onChange={(e) => setCatIcon(e.target.value)}>
            <option value="">— sem ícone —</option>
            {ICONES.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
          <label htmlFor="cat-img">Imagem</label>
          <select id="cat-img" value={catImg} onChange={(e) => setCatImg(e.target.value)}>
            <option value="">— sem imagem —</option>
            {IMAGENS.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
          <div className="admin-form__botoes">
            <button className="btn btn--primary" type="button" disabled={ocupado || !catLabel} onClick={guardaCategoria}>
              {catId ? "Guardar alterações" : "Criar categoria"}
            </button>
            {catId && <button className="btn btn--ghost" type="button" onClick={limpaCategoria}>Cancelar edição</button>}
          </div>
        </div>
        <ul className="admin-lista">
          {categorias.map((c) => (
            <li key={c.id} className="admin-item">
              <div className="admin-item__texto">
                <strong>{c.label}</strong>
                <span>{c.slug} · ícone: {c.icon || "—"} · imagem: {c.image_path || "—"}</span>
              </div>
              <div className="admin-item__acoes">
                <button className="btn btn--ghost" type="button" onClick={() => editaCategoria(c)}>Editar</button>
                <button className="btn btn--ghost admin-btn-risco" type="button" onClick={() => apagaCategoria(c.id)}>Apagar</button>
              </div>
            </li>
          ))}
          {categorias.length === 0 && <li className="admin-item admin-item--vazio">Sem categorias na base de dados.</li>}
        </ul>
      </section>

      {/* Utilizadores */}
      <section className="admin-card" aria-labelledby="t-utilizadores">
        <h2 id="t-utilizadores">Admins e funcionários</h2>
        <div className="admin-form">
          <label htmlFor="u-nome">Nome</label>
          <input id="u-nome" value={uNome} onChange={(e) => setUNome(e.target.value)} placeholder="Ex.: Ana Pereira" />
          <label htmlFor="u-email">Email</label>
          <input id="u-email" type="email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} placeholder="ana@abrudi.pt" />
          <label htmlFor="u-papel">Papel</label>
          <select id="u-papel" value={uPapel} onChange={(e) => setUPapel(e.target.value as "admin" | "funcionario")}>
            <option value="funcionario">Funcionário</option>
            <option value="admin">Administrador</option>
          </select>
          <label htmlFor="u-senha">Senha (vazio = gerar e enviar por email)</label>
          <input id="u-senha" value={uSenha} onChange={(e) => setUSenha(e.target.value)} placeholder="vazio = gerada automaticamente" />
          <button className="btn btn--primary" type="button" disabled={ocupado || !uNome || !uEmail} onClick={criaUtilizador}>
            Criar conta e enviar credenciais
          </button>
        </div>
        <ul className="admin-lista">
          {utilizadores.map((u) => (
            <li key={u.id} className="admin-item">
              <div className="admin-item__texto">
                <strong>{u.nome}</strong>
                <span>{u.email} · {papelTexto(u.papel)} · desde {formataData(u.criado)}</span>
              </div>
              <div className="admin-item__acoes">
                <button className="btn btn--ghost admin-btn-risco" type="button" onClick={() => apagaUtilizador(u.id)}>Apagar</button>
              </div>
            </li>
          ))}
          {utilizadores.length === 0 && <li className="admin-item admin-item--vazio">Sem contas registadas além do bootstrap.</li>}
        </ul>
      </section>

      {/* Comunicados */}
      <section className="admin-card" aria-labelledby="t-comunicados">
        <h2 id="t-comunicados">Comunicados aos trabalhadores</h2>
        <div className="admin-form">
          <label htmlFor="c-titulo">Título</label>
          <input id="c-titulo" value={cTitulo} onChange={(e) => setCTitulo(e.target.value)} placeholder="Ex.: Reunião geral a sábado" />
          <label htmlFor="c-texto">Comunicado</label>
          <textarea id="c-texto" rows={5} value={cTexto} onChange={(e) => setCTexto(e.target.value)} />
          <button className="btn btn--primary" type="button" disabled={ocupado || !cTitulo || !cTexto} onClick={enviaComunicado}>
            Enviar por email aos funcionários
          </button>
        </div>
        <ul className="admin-lista">
          {comunicados.map((c) => (
            <li key={c.id} className="admin-item">
              <div className="admin-item__texto">
                <strong>{c.titulo}</strong>
                <span>{formataData(c.criado)} · enviados: {c.enviados} · falhados: {c.falhas}</span>
              </div>
            </li>
          ))}
          {comunicados.length === 0 && <li className="admin-item admin-item--vazio">Nenhum comunicado enviado ainda.</li>}
        </ul>
      </section>
    </main>
  );
}
