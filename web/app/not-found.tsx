import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <main className="container pagina pagina--estreita vazio">
      <h1 className="pagina__titulo">Página não encontrada</h1>
      <p>O endereço pode estar errado ou o conteúdo já não está disponível.</p>
      <Link className="btn btn--primary" href="/">Voltar ao início</Link>
    </main>
  );
}
