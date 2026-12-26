import { descrever, lerPedido, validar } from '@/lib/agendamento';
import { EnvioNaoConfigurado, enviarPedido } from '@/lib/envio';

export const runtime = 'nodejs';

const JANELA_MS = 10 * 60_000;
const MAX_POR_JANELA = 5;
/** Limite por instância. Segura abuso simples; para mais que isso, use o firewall da hospedagem. */
const acessos = new Map<string, number[]>();

function excedeu(ip: string) {
  const agora = Date.now();
  if (acessos.size > 5000) acessos.clear();
  const recentes = (acessos.get(ip) ?? []).filter(t => agora - t < JANELA_MS);
  recentes.push(agora);
  acessos.set(ip, recentes);
  return recentes.length > MAX_POR_JANELA;
}

const responder = (status: number, corpo: object) => Response.json(corpo, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(req: Request) {
  const bruto = await req.text();
  if (bruto.length > 4000) return responder(413, { erro: 'invalido' });

  let corpo: unknown;
  try {
    corpo = JSON.parse(bruto);
  } catch {
    return responder(400, { erro: 'invalido' });
  }

  // Campo invisível: só robôs preenchem. Respondem como sucesso para não ensinar o robô.
  if (typeof corpo === 'object' && corpo !== null && (corpo as Record<string, unknown>).site) return responder(200, { ok: true });

  const pedido = lerPedido(corpo);
  const erros = validar(pedido);
  if (Object.keys(erros).length > 0) return responder(422, { erro: 'validacao', campos: erros });

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (excedeu(ip)) return responder(429, { erro: 'limite' });

  try {
    await enviarPedido(descrever(pedido));
    return responder(200, { ok: true });
  } catch (e) {
    const semDestino = e instanceof EnvioNaoConfigurado;
    console.error('[agendamento]', e instanceof Error ? e.message : e);
    return responder(semDestino ? 503 : 502, { erro: semDestino ? 'nao_configurado' : 'envio' });
  }
}
