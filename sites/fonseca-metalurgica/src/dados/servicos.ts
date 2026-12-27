export type ServicoId = "portao" | "porta-de-enrolar" | "inox" | "estrutura" | "conserto";

/** Opções do orçamento. `mensagem` completa a frase "Quero um orçamento de ...". */
export const servicos: { id: ServicoId; nome: string; mensagem: string }[] = [
  { id: "portao", nome: "Portão automático", mensagem: "portão automático" },
  { id: "porta-de-enrolar", nome: "Porta de enrolar", mensagem: "porta de enrolar" },
  { id: "inox", nome: "Inox e sob medida", mensagem: "inox ou peça sob medida" },
  { id: "estrutura", nome: "Estrutura metálica", mensagem: "estrutura metálica" },
  { id: "conserto", nome: "Conserto ou revisão de portão", mensagem: "conserto ou revisão de portão" },
];

export type SinalId = "barulho" | "trava" | "controle" | "ferrugem";
export const sinais: { id: SinalId; titulo: string; detalhe: string; mensagem: string }[] = [
  { id: "barulho", titulo: "Barulho estranho no motor", detalhe: "O som mudou e não voltou ao normal.", mensagem: "o motor está fazendo um barulho estranho" },
  { id: "trava", titulo: "Trava ou demora para abrir", detalhe: "Para no meio do caminho ou fica lento.", mensagem: "ele está travando ou demorando para abrir" },
  { id: "controle", titulo: "Controle falha ou perdeu alcance", detalhe: "Só funciona de perto ou depois de insistir.", mensagem: "o controle está falhando ou perdeu alcance" },
  { id: "ferrugem", titulo: "Ferrugem no trilho e na estrutura", detalhe: "Manchas e pontos ásperos onde o portão corre.", mensagem: "apareceu ferrugem no trilho e na estrutura" },
];
