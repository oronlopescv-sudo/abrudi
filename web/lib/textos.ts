/* Textos partilhados (estados, perfis, mensagens de erro).
   Ficam fora dos componentes para facilitar um futuro segundo idioma (PROMPT §13). */

export const ESTADOS_ENCOMENDA = {
  pendente: "Pendente",
  confirmada: "Confirmada",
  em_preparacao: "Em preparação",
  pronta_recolha: "Pronta para recolha",
  enviada: "Enviada",
  entregue: "Entregue",
  cancelada: "Cancelada",
} as const;
export type EstadoEncomenda = keyof typeof ESTADOS_ENCOMENDA;
export const LISTA_ESTADOS = Object.keys(ESTADOS_ENCOMENDA) as EstadoEncomenda[];

export const METODOS_ENTREGA = { entrega: "Entrega na morada", recolha: "Recolha na loja" } as const;

export const PAPEIS = {
  admin: "Administrador",
  gestor: "Gestor",
  armazem: "Armazém",
  rh: "Recursos Humanos",
  funcionario: "Funcionário",
  cliente: "Cliente",
} as const;

export const TIPOS_MENSAGEM = { contacto: "Contacto", servico: "Pedido de serviço", suporte: "Suporte" } as const;
export const ESTADOS_MENSAGEM = { nova: "Nova", respondida: "Respondida", arquivada: "Arquivada" } as const;

export const ESTADOS_EMAIL: Record<string, string> = {
  aceite: "Aceite pelo fornecedor",
  falhado: "Falhou",
  "nao-configurado": "Não enviado (Resend por configurar)",
};

export const ICONES_CATEGORIA = ["house", "bricks", "roller", "wrench", "pipe", "plug", "tiles", "building", "box", "truck"] as const;

export const ERROS = {
  bd: "Não foi possível ligar à base de dados. Tente novamente dentro de momentos.",
  permissao: "Não tem permissão para esta ação.",
  sessao: "A sua sessão terminou. Entre novamente.",
  muitasTentativas: "Demasiadas tentativas. Aguarde alguns minutos e tente de novo.",
  email: "Indique um email válido, por exemplo nome@dominio.cv.",
  telefone: "Indique um telefone válido (apenas números, espaços e +).",
  senhaCurta: "A palavra-passe precisa de pelo menos 8 caracteres.",
} as const;
