import { empresa } from "../dados/empresa.ts";
import { servicos, sinais, type ServicoId, type SinalId } from "../dados/servicos.ts";

export type Pedido = { servico: ServicoId | ""; bairro: string; medida: string; descricao: string; nome: string };

const limpar = (t: string) => t.replace(/\s+/g, " ").trim();

export function linkWhatsapp(mensagem?: string) {
  const base = `https://wa.me/${empresa.whatsapp}`;
  return mensagem ? `${base}?text=${encodeURIComponent(mensagem)}` : base;
}

/** Monta a mensagem do orçamento só com o que foi preenchido. */
export function mensagemOrcamento(p: Pedido) {
  const servico = servicos.find((s) => s.id === p.servico);
  const nome = limpar(p.nome);
  const linhas = [
    `Olá! ${nome ? `Meu nome é ${nome}. ` : ""}Quero um orçamento${servico ? ` de ${servico.mensagem}` : ""}.`,
    limpar(p.bairro) && `Bairro: ${limpar(p.bairro)}`,
    limpar(p.medida) && `Medida aproximada: ${limpar(p.medida)}`,
    limpar(p.descricao) && `Detalhes: ${limpar(p.descricao)}`,
  ].filter(Boolean);
  return linhas.join("\n");
}

export function mensagemConserto(id: SinalId) {
  const sinal = sinais.find((s) => s.id === id)!;
  return `Olá! Meu portão está com problema: ${sinal.mensagem}. Vou enviar uma foto aqui na conversa.`;
}

export type Erros = Partial<Record<keyof Pedido, string>>;
/** Campos obrigatórios de cada etapa. A medida é sempre opcional. */
export function validarEtapa(etapa: number, p: Pedido): Erros {
  const e: Erros = {};
  if (etapa === 0 && !p.servico) e.servico = "Escolha um serviço para continuar.";
  if (etapa === 1 && !limpar(p.bairro)) e.bairro = "Escreva o bairro onde o serviço vai ser feito.";
  if (etapa === 2 && !limpar(p.descricao)) e.descricao = "Conte em uma frase o que você precisa.";
  if (etapa === 2 && !limpar(p.nome)) e.nome = "Escreva seu nome para a gente saber com quem fala.";
  return e;
}
