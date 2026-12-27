import test from "node:test";
import assert from "node:assert/strict";
import { linkWhatsapp, mensagemConserto, mensagemOrcamento, validarEtapa } from "../src/lib/whatsapp.ts";

const cheio = { servico: "portao", bairro: " Tiradentes ", medida: "3 x 2 m", descricao: "Garagem & corredor\nde casa", nome: "Ana" } as const;

test("mensagem completa inclui todos os campos, sem espaços sobrando", () => {
  assert.equal(
    mensagemOrcamento(cheio),
    "Olá! Meu nome é Ana. Quero um orçamento de portão automático.\nBairro: Tiradentes\nMedida aproximada: 3 x 2 m\nDetalhes: Garagem & corredor de casa",
  );
});
test("medida vazia não aparece", () => {
  assert.doesNotMatch(mensagemOrcamento({ ...cheio, medida: "  " }), /Medida/);
});
test("link usa o número verificado e codifica a mensagem", () => {
  const u = new URL(linkWhatsapp(mensagemOrcamento(cheio)));
  assert.equal(u.origin + u.pathname, "https://wa.me/5569999819733");
  assert.equal(u.searchParams.get("text"), mensagemOrcamento(cheio));
});
test("conserto descreve o defeito", () => assert.match(mensagemConserto("ferrugem"), /ferrugem no trilho/));
test("validação por etapa", () => {
  const vazio = { servico: "", bairro: "", medida: "", descricao: "", nome: "" } as const;
  assert.deepEqual(Object.keys(validarEtapa(0, vazio)), ["servico"]);
  assert.deepEqual(Object.keys(validarEtapa(1, vazio)), ["bairro"]);
  assert.deepEqual(Object.keys(validarEtapa(2, vazio)), ["descricao", "nome"]);
  for (const e of [0, 1, 2]) assert.deepEqual(validarEtapa(e, cheio), {});
});
