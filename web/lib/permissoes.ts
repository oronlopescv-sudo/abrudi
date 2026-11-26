/* Controlo de acesso por perfil (PROMPT §9). Negar por defeito: só passa o que está na lista.
   Usado no servidor para autorizar e na interface apenas para esconder opções. */

export type Papel = "admin" | "gestor" | "armazem" | "rh" | "funcionario" | "cliente";

export type Modulo =
  | "dashboard"
  | "produtos"
  | "categorias"
  | "encomendas"
  | "clientes"
  | "funcionarios"
  | "documentos"
  | "recibos"
  | "faltas"
  | "comunicados"
  | "publicidade"
  | "mensagens"
  | "relatorios"
  | "configuracoes"
  | "auditoria";

const TODOS: Modulo[] = [
  "dashboard", "produtos", "categorias", "encomendas", "clientes", "funcionarios", "documentos", "recibos",
  "faltas", "comunicados", "publicidade", "mensagens", "relatorios", "configuracoes", "auditoria",
];

const MAPA: Record<Papel, Modulo[]> = {
  admin: TODOS,
  gestor: ["dashboard", "produtos", "categorias", "encomendas", "clientes", "publicidade", "mensagens", "relatorios"],
  armazem: ["dashboard", "produtos", "encomendas"],
  rh: ["dashboard", "funcionarios", "documentos", "recibos", "faltas", "comunicados", "mensagens"],
  funcionario: [],
  cliente: [],
};

export const PAPEIS_VALIDOS = Object.keys(MAPA) as Papel[];

export function ePapel(valor: unknown): valor is Papel {
  return typeof valor === "string" && (PAPEIS_VALIDOS as string[]).includes(valor);
}

export function pode(papel: Papel, modulo: Modulo): boolean {
  return MAPA[papel]?.includes(modulo) ?? false;
}

export function modulosDe(papel: Papel): Modulo[] {
  return MAPA[papel] ?? [];
}

/** Tem acesso ao painel de administração (algum módulo). */
export function temPainel(papel: Papel): boolean {
  return modulosDe(papel).length > 0;
}

/** Colaboradores da empresa (têm portal do funcionário, recibos e faltas). */
export function eColaborador(papel: Papel): boolean {
  return papel !== "cliente";
}

/** Só o administrador atribui perfis com acesso ao painel. */
export function podeAtribuir(quem: Papel, papelAlvo: Papel): boolean {
  if (quem === "admin") return papelAlvo !== "cliente";
  return papelAlvo === "funcionario";
}

/** Se o perfil pode abrir um caminho interno (usado no regresso depois de entrar). */
export function podeAbrir(papel: Papel, caminho: string): boolean {
  if (/^\/admin(\/|$|\?)/.test(caminho)) return temPainel(papel);
  if (/^\/funcionario(\/|$|\?)/.test(caminho)) return eColaborador(papel);
  if (/^\/conta(\/|$|\?)/.test(caminho)) return papel === "cliente";
  return true;
}

/** Para onde vai cada perfil depois de entrar. */
export function areaDe(papel: Papel): string {
  if (papel === "cliente") return "/conta";
  if (temPainel(papel)) return "/admin";
  return "/funcionario";
}
