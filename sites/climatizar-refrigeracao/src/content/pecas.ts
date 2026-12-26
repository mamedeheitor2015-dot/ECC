export type PecaId = 'painel' | 'filtros' | 'gabinete' | 'serpentina' | 'turbina' | 'placa' | 'bandeja' | 'aletas';

/** Partes clicáveis da cena 3D, na ordem em que aparecem da frente para trás. */
export const pecas: { id: PecaId; nome: string; funcao: string; sinal: string; sintoma: string }[] = [
  { id: 'painel', nome: 'Painel frontal', funcao: 'Fecha o aparelho e dá acesso aos filtros.', sinal: 'Mal encaixado, vibra e faz barulho.', sintoma: 'ar-barulho' },
  {
    id: 'filtros',
    nome: 'Filtros de ar',
    funcao: 'Seguram a poeira antes que ela chegue à serpentina.',
    sinal: 'Sujos, deixam passar pouco ar e o ambiente demora a gelar.',
    sintoma: 'ar-nao-gela'
  },
  {
    id: 'gabinete',
    nome: 'Gabinete',
    funcao: 'Recebe o ar quente pela grade de cima e guia o ar frio até a saída.',
    sinal: 'Grade coberta de pó reduz a entrada de ar.',
    sintoma: 'ar-nao-gela'
  },
  {
    id: 'serpentina',
    nome: 'Serpentina',
    funcao: 'É onde o ar perde calor. O fluido refrigerante corre dentro dos tubos de cobre.',
    sinal: 'Com sujeira ou pouco fluido, forma gelo ou para de gelar.',
    sintoma: 'ar-gelo'
  },
  {
    id: 'turbina',
    nome: 'Turbina',
    funcao: 'Puxa o ar quente e empurra o ar frio para o ambiente.',
    sinal: 'Com sujeira nas pás, perde força e faz barulho.',
    sintoma: 'ar-barulho'
  },
  {
    id: 'placa',
    nome: 'Placa eletrônica',
    funcao: 'Recebe o comando do controle e liga cada parte do aparelho.',
    sinal: 'Com defeito, o aparelho não liga ou desliga sozinho.',
    sintoma: 'ar-nao-liga'
  },
  {
    id: 'bandeja',
    nome: 'Bandeja e dreno',
    funcao: 'Recolhem a água que se forma na serpentina e levam para fora.',
    sinal: 'Entupidos, a água pinga dentro de casa.',
    sintoma: 'ar-pinga'
  },
  { id: 'aletas', nome: 'Aleta de direção', funcao: 'Aponta o ar frio para cima ou para baixo.', sinal: 'Travada, o ar sai sempre para o mesmo lado.', sintoma: 'outro' }
];
