import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { linkWhatsApp } from '../src/content/empresa.ts';
import { descrever, formatarTelefone, lerPedido, mensagemWhatsApp, validar } from '../src/lib/agendamento.ts';
import { EnvioNaoConfigurado, enviarPedido, temDestino } from '../src/lib/envio.ts';
import { dentroDoHorario } from '../src/lib/horario.ts';

const ok = { aparelho: 'refrigerador', sintoma: 'gel-vaza', bairro: 'Centro', periodo: 'manha', telefone: '(87) 98888-7777' };

test('aceita um pedido completo', () => assert.deepEqual(validar(ok), {}));

test('aponta todos os campos vazios', () => {
  assert.deepEqual(Object.keys(validar(lerPedido(null))).sort(), ['aparelho', 'bairro', 'periodo', 'sintoma', 'telefone']);
});

test('recusa sintoma de outro aparelho e chaves herdadas', () => {
  assert.ok(validar({ ...ok, sintoma: 'ar-pinga' }).sintoma);
  assert.ok(validar({ ...ok, aparelho: 'toString' }).aparelho);
  assert.ok(validar({ ...ok, periodo: 'constructor' }).periodo);
});

test('telefone: fixo, celular, +55 e inválidos', () => {
  for (const t of ['8738611234', '87988887777', '+55 87 98888-7777']) assert.equal(validar({ ...ok, telefone: t }).telefone, undefined, t);
  for (const t of ['988887777', '00988887777', '87888877776', '8798888']) assert.ok(validar({ ...ok, telefone: t }).telefone, t);
});

test('formata o telefone durante a digitação', () => {
  assert.equal(formatarTelefone('87'), '87');
  assert.equal(formatarTelefone('87988'), '(87) 988');
  assert.equal(formatarTelefone('8738611234'), '(87) 3861-1234');
  assert.equal(formatarTelefone('+5587988887777'), '(87) 98888-7777');
});

test('horário usa o fuso de Petrolina e fecha no domingo', () => {
  assert.equal(dentroDoHorario(new Date('2026-12-28T10:00:00Z'), 7, 18), true);
  assert.equal(dentroDoHorario(new Date('2026-12-28T09:59:00Z'), 7, 18), false);
  assert.equal(dentroDoHorario(new Date('2026-12-28T21:00:00Z'), 7, 18), false);
  assert.equal(dentroDoHorario(new Date('2026-12-27T15:00:00Z'), 7, 18), false);
});

test('envio: webhook e e-mail recebem os dados; falha vira erro', async () => {
  const recebidos: { url?: string; auth?: string; corpo: Record<string, unknown> }[] = [];
  const servidor = createServer((req, res) => {
    let b = '';
    req.on('data', c => (b += c));
    req.on('end', () => {
      recebidos.push({ url: req.url, auth: req.headers.authorization, corpo: JSON.parse(b) });
      res.statusCode = req.url === '/falha' ? 500 : 200;
      res.end();
    });
  });
  await new Promise<void>(r => servidor.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(servidor.address() as { port: number }).port}`;
  try {
    await assert.rejects(enviarPedido(descrever(ok), {}), EnvioNaoConfigurado);
    const email = { RESEND_API_KEY: 'k', RESEND_API_URL: `${base}/email`, AGENDAMENTO_EMAIL_DESTINO: 'a@exemplo.com', AGENDAMENTO_EMAIL_REMETENTE: 'b@exemplo.com' };
    await enviarPedido(descrever(ok), { AGENDAMENTO_WEBHOOK_URL: `${base}/hook`, ...email });
    const hook = recebidos.find(r => r.url === '/hook')!;
    assert.equal(hook.corpo.sintoma, 'Vaza água');
    const mail = recebidos.find(r => r.url === '/email')!;
    assert.equal(mail.auth, 'Bearer k');
    assert.match(String(mail.corpo.text), /\(87\) 98888-7777/);
    await assert.rejects(enviarPedido(descrever(ok), { AGENDAMENTO_WEBHOOK_URL: `${base}/falha` }));
    await enviarPedido(descrever(ok), { AGENDAMENTO_WEBHOOK_URL: `${base}/falha`, ...email });
  } finally {
    servidor.close();
  }
});

test('WhatsApp leva o pedido no número da empresa', () => {
  const u = new URL(linkWhatsApp(mensagemWhatsApp(ok)));
  assert.equal(u.origin + u.pathname, 'https://wa.me/5587988750672');
  assert.equal(
    u.searchParams.get('text'),
    'Olá! Quero agendar um atendimento.\n\nAparelho: Refrigerador\nSintoma: Vaza água\nBairro: Centro\nPeríodo: Manhã, das 7h às 12h\nTelefone: (87) 98888-7777'
  );
});

test('envio pelo site só aparece com destino completo', () => {
  assert.equal(temDestino({}), false);
  assert.equal(temDestino({ RESEND_API_KEY: 'k' }), false);
  assert.equal(temDestino({ AGENDAMENTO_WEBHOOK_URL: 'https://exemplo.com' }), true);
});
