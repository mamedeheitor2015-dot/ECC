import { aparelhos, acharSintoma, SINTOMA_OUTRO, type AparelhoId } from '../content/sintomas.ts';

export const periodos = {
  manha: 'Manhã, das\u00a07h\u00a0às\u00a012h',
  tarde: 'Tarde, das\u00a012h\u00a0às\u00a018h',
  qualquer: 'Qualquer período'
} as const;

export type PeriodoId = keyof typeof periodos;
export type Campo = 'aparelho' | 'sintoma' | 'bairro' | 'periodo' | 'telefone';
export type Pedido = Record<Campo, string>;
export type Erros = Partial<Record<Campo, string>>;

/** DDDs em uso no Brasil. */
const DDDS = new Set(
  '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(
    ' '
  )
);

/** Só os dígitos, sem o código do país quando ele vier colado. */
export function digitosTelefone(valor: string) {
  const d = valor.replace(/\D/g, '');
  return d.length > 11 && d.startsWith('55') ? d.slice(2) : d;
}

export function formatarTelefone(valor: string) {
  const d = digitosTelefone(valor).slice(0, 11);
  if (d.length < 3) return d;
  const corte = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, corte)}${d.length > corte ? `-${d.slice(corte)}` : ''}`;
}

function telefoneValido(valor: string) {
  const d = digitosTelefone(valor);
  if (!DDDS.has(d.slice(0, 2))) return false;
  return d.length === 11 ? d[2] === '9' : d.length === 10 && /[2-5]/.test(d[2]);
}

function ehAparelho(valor: string): valor is AparelhoId {
  return Object.hasOwn(aparelhos, valor);
}

export function validar(p: Pedido): Erros {
  const erros: Erros = {};
  if (!ehAparelho(p.aparelho)) erros.aparelho = 'Escolha o aparelho.';
  if (!p.sintoma) erros.sintoma = 'Escolha o que está acontecendo.';
  else if (p.sintoma !== SINTOMA_OUTRO.id && !(ehAparelho(p.aparelho) && acharSintoma(p.aparelho, p.sintoma))) erros.sintoma = 'Escolha um sintoma da lista.';
  const bairro = p.bairro.trim();
  if (bairro.length < 2) erros.bairro = 'Informe o bairro.';
  else if (bairro.length > 80) erros.bairro = 'Use no máximo 80 caracteres.';
  if (!Object.hasOwn(periodos, p.periodo)) erros.periodo = 'Escolha um período.';
  if (!p.telefone.trim()) erros.telefone = 'Informe um telefone para retorno.';
  else if (!telefoneValido(p.telefone)) erros.telefone = 'Confira o número: DDD e 8 ou 9 dígitos.';
  return erros;
}

/** Converte um corpo JSON desconhecido em pedido, sem confiar nos tipos. */
export function lerPedido(corpo: unknown): Pedido {
  const o = (typeof corpo === 'object' && corpo !== null ? corpo : {}) as Record<string, unknown>;
  const texto = (c: Campo) => (typeof o[c] === 'string' ? (o[c] as string).slice(0, 200) : '');
  return { aparelho: texto('aparelho'), sintoma: texto('sintoma'), bairro: texto('bairro'), periodo: texto('periodo'), telefone: texto('telefone') };
}

/** Mensagem que o visitante envia pelo próprio WhatsApp. */
export function mensagemWhatsApp(p: Pedido) {
  const r = descrever(p);
  return [
    'Olá! Quero agendar um atendimento.',
    '',
    `Aparelho: ${r.aparelho}`,
    `Sintoma: ${r.sintoma}`,
    `Bairro: ${r.bairro}`,
    `Período: ${r.periodo}`,
    `Telefone: ${r.telefone}`
  ].join('\n');
}

/** Pedido já validado, com os rótulos que a empresa vai ler. */
export function descrever(p: Pedido) {
  const aparelho = p.aparelho as AparelhoId;
  return {
    aparelho: aparelhos[aparelho].rotulo,
    sintoma: acharSintoma(aparelho, p.sintoma)?.rotulo ?? SINTOMA_OUTRO.rotulo,
    bairro: p.bairro.trim().replace(/\s+/g, ' '),
    periodo: periodos[p.periodo as PeriodoId].replace(/\u00a0/g, ' '),
    telefone: formatarTelefone(p.telefone)
  };
}
