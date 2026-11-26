"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "./Icons";
import { useCarrinhoValidado } from "./CarrinhoValidado";
import { submeterEncomenda } from "@/app/acoes/loja";
import { formatCve } from "@/lib/formatos";

type Config = { entrega: boolean; recolha: boolean; custoEntrega: number | null; pagamento: string; morada: string };
type Cliente = { nome: string; email: string; telefone: string; morada: string } | null;

const TEL = /^\+?[\d\s]{7,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Checkout({ config, cliente }: { config: Config; cliente: Cliente }) {
  const { itens, total, limpar, aviso, validado } = useCarrinhoValidado();
  const router = useRouter();
  const [passo, setPasso] = useState<"dados" | "rever">("dados");
  const [dados, setDados] = useState({
    nome: cliente?.nome ?? "",
    telefone: cliente?.telefone ?? "",
    email: cliente?.email ?? "",
    metodo: (config.recolha ? "recolha" : "entrega") as "entrega" | "recolha",
    morada: cliente?.morada ?? "",
    notas: "",
  });
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState("");
  const [pendente, iniciar] = useTransition();

  const entrega = dados.metodo === "entrega" ? config.custoEntrega ?? 0 : 0;

  if (validado && itens.length === 0) {
    return (
      <div className="vazio">
        <Icon name="cart" />
        <p>O carrinho está vazio. Adicione produtos antes de finalizar.</p>
        <Link className="btn btn--primary" href="/produtos">Ver o catálogo</Link>
      </div>
    );
  }

  function validar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (dados.nome.trim().length < 2) er.nome = "Indique o nome.";
    if (!TEL.test(dados.telefone.trim())) er.telefone = "Indique um telefone válido (ex.: 991 23 45).";
    if (dados.email.trim() && !EMAIL.test(dados.email.trim())) er.email = "Email inválido (ex.: nome@dominio.cv).";
    if (dados.metodo === "entrega" && dados.morada.trim().length < 5) er.morada = "Indique a morada de entrega.";
    setErros(er);
    if (Object.keys(er).length === 0) {
      setPasso("rever");
      window.scrollTo({ top: 0 });
    } else {
      document.getElementById(`co-${Object.keys(er)[0]}`)?.focus();
    }
  }

  function confirmar() {
    setErroGeral("");
    iniciar(async () => {
      const r = await submeterEncomenda({ ...dados, itens: itens.map((i) => ({ id: i.id, qtd: i.qtd })) });
      if (!r.ok) {
        setErroGeral(r.mensagem);
        return;
      }
      limpar();
      router.push(`/encomendas/${r.numero}?t=${r.token}&nova=1${r.emailEnviado ? "&email=1" : ""}`);
    });
  }

  const resumo = (
    <aside className="checkout__resumo" aria-label="Resumo da encomenda">
      <h2>Resumo</h2>
      <ul>
        {itens.map((i) => (
          <li key={i.id}>
            <span>{i.qtd} × {i.nome}</span>
            <strong>{formatCve(i.preco * i.qtd)}</strong>
          </li>
        ))}
      </ul>
      <p><span>Subtotal</span><strong>{formatCve(total)}</strong></p>
      {dados.metodo === "entrega" && (
        <p><span>Entrega</span><strong>{config.custoEntrega === null ? "a combinar" : formatCve(entrega)}</strong></p>
      )}
      <p className="checkout__total"><span>Total</span><strong>{formatCve(total + entrega)}</strong></p>
      <p className="gaveta__nota">{config.pagamento}</p>
    </aside>
  );

  if (passo === "rever") {
    return (
      <div className="checkout">
        <section className="checkout__principal" aria-labelledby="t-rever">
          <h2 id="t-rever">Rever e confirmar</h2>
          <dl className="lista-dados">
            <dt>Nome</dt><dd>{dados.nome}</dd>
            <dt>Telefone</dt><dd>{dados.telefone}</dd>
            <dt>Email</dt><dd>{dados.email || "—"}</dd>
            <dt>Método</dt><dd>{dados.metodo === "entrega" ? "Entrega na morada" : "Recolha na loja"}</dd>
            {dados.metodo === "entrega" ? (<><dt>Morada</dt><dd>{dados.morada}</dd></>) : config.morada ? (<><dt>Loja</dt><dd>{config.morada}</dd></>) : null}
            {dados.notas && (<><dt>Notas</dt><dd>{dados.notas}</dd></>)}
          </dl>
          {erroGeral && <p className="aviso aviso--erro" role="alert">{erroGeral}</p>}
          <div className="form__acoes">
            <button type="button" className="btn btn--contorno" onClick={() => setPasso("dados")} disabled={pendente}>Alterar dados</button>
            <button type="button" className="btn btn--primary" onClick={confirmar} disabled={pendente} data-confirmar>
              {pendente ? "A enviar…" : "Confirmar encomenda"}
            </button>
          </div>
        </section>
        {resumo}
      </div>
    );
  }

  const campo = (nome: keyof typeof dados) => ({
    id: `co-${nome}`,
    value: dados[nome],
    onChange: (e: { target: { value: string } }) => setDados({ ...dados, [nome]: e.target.value }),
    "aria-invalid": erros[nome] ? true : undefined,
    "aria-describedby": erros[nome] ? `co-${nome}-erro` : undefined,
  });
  const erro = (nome: string) => erros[nome] && <small id={`co-${nome}-erro`} className="campo__erro">{erros[nome]}</small>;

  return (
    <div className="checkout">
      <form className="checkout__principal form" onSubmit={validar} noValidate>
        {aviso && <p className="aviso aviso--info" role="status">{aviso}</p>}
        <h2>Os seus dados</h2>
        <div className="grelha-campos">
          <div className="campo"><label htmlFor="co-nome">Nome completo *</label><input {...campo("nome")} autoComplete="name" required />{erro("nome")}</div>
          <div className="campo"><label htmlFor="co-telefone">Telefone *</label><input {...campo("telefone")} type="tel" inputMode="tel" autoComplete="tel" required />{erro("telefone")}</div>
          <div className="campo campo--largo"><label htmlFor="co-email">Email (para receber a confirmação)</label><input {...campo("email")} type="email" autoComplete="email" />{erro("email")}</div>
        </div>
        <fieldset className="opcoes">
          <legend>Entrega ou recolha *</legend>
          {config.recolha && (
            <label className="opcao">
              <input type="radio" name="metodo" value="recolha" checked={dados.metodo === "recolha"} onChange={() => setDados({ ...dados, metodo: "recolha" })} />
              <span><strong>Recolha na loja</strong>{config.morada && <small>{config.morada}</small>}</span>
            </label>
          )}
          {config.entrega && (
            <label className="opcao">
              <input type="radio" name="metodo" value="entrega" checked={dados.metodo === "entrega"} onChange={() => setDados({ ...dados, metodo: "entrega" })} />
              <span><strong>Entrega na morada</strong><small>{config.custoEntrega === null ? "Custo a combinar com a ABRUDI" : `Custo: ${formatCve(config.custoEntrega)}`}</small></span>
            </label>
          )}
        </fieldset>
        {dados.metodo === "entrega" && (
          <div className="campo"><label htmlFor="co-morada">Morada de entrega *</label><textarea {...campo("morada")} rows={3} autoComplete="street-address" />{erro("morada")}</div>
        )}
        <div className="campo"><label htmlFor="co-notas">Notas (opcional)</label><textarea {...campo("notas")} rows={3} placeholder="Ex.: melhor hora para contactar" /></div>
        <div className="form__acoes">
          <Link className="btn btn--contorno" href="/carrinho">Voltar ao carrinho</Link>
          <button className="btn btn--primary" type="submit">Continuar para revisão <Icon name="arrow" /></button>
        </div>
      </form>
      {resumo}
    </div>
  );
}
