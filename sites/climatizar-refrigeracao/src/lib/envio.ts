import type { descrever } from './agendamento.ts';

type Resumo = ReturnType<typeof descrever>;

export class EnvioNaoConfigurado extends Error {}

const LIMITE_MS = 8000;

async function postar(url: string, corpo: unknown, cabecalhos: Record<string, string> = {}) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...cabecalhos },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(LIMITE_MS)
  });
  if (!r.ok) throw new Error(`destino respondeu ${r.status}`);
}

/** Sem destino, o site oferece só o WhatsApp em vez de um botão que falharia. Lido no build. */
export function temDestino(env: Record<string, string | undefined> = process.env) {
  return Boolean(env.AGENDAMENTO_WEBHOOK_URL || (env.RESEND_API_KEY && env.AGENDAMENTO_EMAIL_DESTINO && env.AGENDAMENTO_EMAIL_REMETENTE));
}

/**
 * Entrega o pedido em todos os destinos configurados.
 * Basta um deles aceitar: o pedido chegou à empresa.
 */
export async function enviarPedido(resumo: Resumo, env: Record<string, string | undefined> = process.env) {
  const envios: Promise<void>[] = [];

  if (env.AGENDAMENTO_WEBHOOK_URL) {
    envios.push(postar(env.AGENDAMENTO_WEBHOOK_URL, { ...resumo, origem: 'site', recebidoEm: new Date().toISOString() }));
  }

  if (env.RESEND_API_KEY && env.AGENDAMENTO_EMAIL_DESTINO && env.AGENDAMENTO_EMAIL_REMETENTE) {
    const texto = [
      'Novo pedido de agendamento pelo site.',
      '',
      `Telefone: ${resumo.telefone}`,
      `Aparelho: ${resumo.aparelho}`,
      `Sintoma: ${resumo.sintoma}`,
      `Bairro: ${resumo.bairro}`,
      `Período: ${resumo.periodo}`
    ].join('\n');
    envios.push(
      postar(
        env.RESEND_API_URL || 'https://api.resend.com/emails',
        {
          from: env.AGENDAMENTO_EMAIL_REMETENTE,
          to: [env.AGENDAMENTO_EMAIL_DESTINO],
          subject: `Agendamento: ${resumo.aparelho}, ${resumo.bairro}`,
          text: texto
        },
        { Authorization: `Bearer ${env.RESEND_API_KEY}` }
      )
    );
  }

  if (envios.length === 0) throw new EnvioNaoConfigurado('nenhum destino configurado');

  const resultados = await Promise.allSettled(envios);
  const falhas = resultados.filter(r => r.status === 'rejected');
  for (const f of falhas) console.error('[agendamento] falha em um destino:', f.reason instanceof Error ? f.reason.message : f.reason);
  if (falhas.length === resultados.length) throw new Error('todos os destinos falharam');
}
