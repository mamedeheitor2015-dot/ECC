import { empresa, enderecoCompleto } from './empresa';

export const duvidas = [
  {
    p: 'Quais aparelhos vocês consertam?',
    r: 'Refrigeradores e ar-condicionado, em casas e comércios de Petrolina. Se o seu aparelho for de outro tipo, ligue antes para confirmar.'
  },
  { p: 'Como sei o horário da visita?', r: 'O formulário envia um pedido, não uma confirmação. O dia e o horário só ficam marcados depois da conversa por telefone ou WhatsApp.' },
  {
    p: 'Quanto custa o conserto?',
    r: 'Depende do aparelho e do defeito, por isso o site não mostra preço. Pergunte ao ligar como funcionam a visita e o orçamento. Pelo Código de Defesa do Consumidor (art. 40), você tem direito a um orçamento prévio com mão de obra, peças e condições de pagamento.'
  },
  { p: 'Vocês atendem no meu bairro?', r: `Informe o bairro no formulário ou na ligação para confirmar. A empresa fica no João de Deus, em Petrolina: ${enderecoCompleto}.` },
  {
    p: 'Preciso desligar o aparelho até a visita?',
    r: 'Desligue se houver cheiro de queimado, faísca, água perto da parte elétrica ou disjuntor desarmando. Nos outros casos, conte o que está acontecendo ao ligar e pergunte se pode continuar usando.'
  },
  {
    p: 'O que devo ter em mãos ao ligar?',
    r: 'Marca e modelo do aparelho, que ficam na etiqueta, o que ele está fazendo e desde quando. Uma foto ou um vídeo do problema também ajuda na hora da visita.'
  },
  { p: 'Qual é o horário de atendimento?', r: `${empresa.horario.texto}. O formulário pode ser enviado a qualquer hora.` }
];
