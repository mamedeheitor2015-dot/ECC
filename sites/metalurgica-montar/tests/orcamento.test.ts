import test from 'node:test';
import assert from 'node:assert/strict';
import { camposVazios, enviarOrcamento, formatarTelefone, LIMITE_ANEXO, medidaValida, telefoneValido, validar, validarAnexo } from '../src/lib/orcamento.ts';

const ok = { ...camposVazios, tipo: 'Industrial', cidade: 'Vitória da Conquista', telefone: '(77) 98888-7777' };

test('formata telefone celular, fixo e colado com +55', () => {
  assert.equal(formatarTelefone('77988887777'), '(77) 98888-7777');
  assert.equal(formatarTelefone('7734221000'), '(77) 3422-1000');
  assert.equal(formatarTelefone('+55 77 98888-7777'), '(77) 98888-7777');
  assert.equal(formatarTelefone('077988887777'), '(77) 98888-7777');
  assert.equal(formatarTelefone('7'), '7');
});

test('valida telefone brasileiro', () => {
  assert.ok(telefoneValido('(77) 98888-7777'));
  assert.ok(telefoneValido('(77) 3422-1000'));
  for (const ruim of ['', '98888-7777', '(00) 98888-7777', '(77) 88888-7777', '(77) 9888']) assert.ok(!telefoneValido(ruim), ruim);
});

test('medidas são opcionais e aceitam vírgula', () => {
  for (const v of ['', '12', '12,5', '12.50']) assert.ok(medidaValida(v), v);
  for (const v of ['0', '-3', 'doze', '12,555', '99999']) assert.ok(!medidaValida(v), v);
});

test('valida anexo por formato e tamanho', () => {
  assert.equal(validarAnexo(null), undefined);
  assert.equal(validarAnexo({ name: 'Planta.PDF', size: 1000 }), undefined);
  assert.match(validarAnexo({ name: 'a.exe', size: 10 })!, /Formato/);
  assert.match(validarAnexo({ name: 'a.pdf', size: LIMITE_ANEXO + 1 })!, /7 MB/);
});

test('pedido completo passa e vazio acusa os obrigatórios', () => {
  assert.deepEqual(validar(ok, null), {});
  assert.deepEqual(Object.keys(validar(camposVazios, null)).sort(), ['cidade', 'telefone', 'tipo']);
});

test('envio só tem sucesso com resposta 2xx', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 404 }));
  await assert.rejects(enviarOrcamento(ok, null, ''), /404/);
});
