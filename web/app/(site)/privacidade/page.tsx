import type { Metadata } from "next";
import Link from "next/link";
import { lerDefinicoes } from "@/lib/dados/definicoes";

export const instant = false;
export const metadata: Metadata = { title: "Privacidade – ABRUDI" };

export default async function Privacidade() {
  const d = await lerDefinicoes();
  return (
    <div className="container pagina pagina--estreita texto-corrido">
      <nav className="migalhas" aria-label="Localização">
        <Link href="/">Início</Link> / <span aria-current="page">Privacidade</span>
      </nav>
      <h1 className="pagina__titulo">Política de privacidade</h1>
      <p className="aviso aviso--info">Texto de base a validar pela ABRUDI e pelo responsável pela proteção de dados.</p>
      <h2>Que dados tratamos</h2>
      <p>Nome, email, telefone e morada indicados em encomendas, contas, contactos e subscrições. Dados de funcionários (documentos, folhas de salário e registos de faltas) só são acessíveis ao próprio e aos serviços autorizados.</p>
      <h2>Para que servem</h2>
      <p>Processar e acompanhar encomendas, responder a pedidos, gerir contas e, apenas com o seu consentimento, enviar novidades e promoções.</p>
      <h2>Os seus direitos</h2>
      <p>Pode pedir acesso, correção ou eliminação dos seus dados pela página de <Link href="/contactos">Contactos</Link>{d.email ? ` ou pelo email ${d.email}` : ""}. Pode deixar de receber publicidade a qualquer momento pelo link no fim de cada email.</p>
      <h2>Responsável</h2>
      <p>{d.empresa_nome}{d.morada ? `, ${d.morada}` : ""}.</p>
    </div>
  );
}
