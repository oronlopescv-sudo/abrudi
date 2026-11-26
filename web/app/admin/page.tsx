import { cookies } from "next/headers";
import { connection } from "next/server";
import { lerToken, NOME_COOKIE } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";
import AdminPainel from "@/components/admin/AdminPainel";

// Página dinâmica (câmara de sessão). instant=false: rota bloqueante simples.
export const instant = false;

export const metadata = {
  title: "ABRUDI — Painel de administração",
  robots: { index: false, follow: false },
};

export default async function Admin() {
  await connection();
  const loja = await cookies();
  const sess = lerToken(loja.get(NOME_COOKIE)?.value);

  if (!sess || sess.papel !== "admin") {
    return <LoginForm />;
  }
  return <AdminPainel eu={{ nome: sess.nome, email: sess.email }} />;
}
