export type AparelhoId = 'ar-condicionado' | 'refrigerador';

export type Sintoma = {
  id: string;
  rotulo: string;
  causas: string[];
  antes: string[];
  alerta?: string;
};

export const aparelhos: Record<AparelhoId, { rotulo: string; sintomas: Sintoma[] }> = {
  'ar-condicionado': {
    rotulo: 'Ar-condicionado',
    sintomas: [
      {
        id: 'ar-nao-gela',
        rotulo: 'Liga, mas não gela',
        causas: ['Filtro ou serpentina com sujeira', 'Unidade externa sem ventilação', 'Vazamento de fluido refrigerante', 'Falha no compressor ou no capacitor'],
        antes: ['Veja se o controle está no modo frio', 'Lave e seque o filtro', 'Confira se nada bloqueia a unidade externa']
      },
      {
        id: 'ar-pinga',
        rotulo: 'Pinga água dentro de casa',
        causas: ['Dreno entupido', 'Bandeja suja ou fora de posição', 'Aparelho desnivelado', 'Gelo derretendo na serpentina'],
        antes: ['Desligue o aparelho', 'Afaste móveis e eletrônicos da água', 'Observe se a água sai também pela mangueira externa'],
        alerta: 'Se a água estiver perto de uma tomada, desligue o disjuntor antes de mexer em qualquer coisa.'
      },
      {
        id: 'ar-barulho',
        rotulo: 'Faz barulho estranho',
        causas: ['Sujeira na turbina', 'Peça ou parafuso solto', 'Desgaste no motor do ventilador', 'Suporte externo vibrando'],
        antes: ['Note se o som vem de dentro ou de fora', 'Grave um áudio ou vídeo do barulho', 'Veja se o painel está bem encaixado']
      },
      {
        id: 'ar-cheiro',
        rotulo: 'Solta cheiro ruim',
        causas: ['Umidade e sujeira na serpentina', 'Filtro sem limpeza', 'Água parada na bandeja ou no dreno'],
        antes: ['Lave o filtro e seque à sombra', 'Deixe o aparelho em modo ventilação por alguns minutos'],
        alerta: 'Cheiro de queimado é outra coisa: desligue o disjuntor e não ligue de novo até o aparelho ser avaliado.'
      },
      {
        id: 'ar-gelo',
        rotulo: 'Forma gelo',
        causas: ['Pouca passagem de ar por sujeira', 'Vazamento de fluido refrigerante', 'Ventilador girando devagar'],
        antes: ['Desligue e deixe o gelo derreter sozinho', 'Não raspe a serpentina: ela amassa com facilidade', 'Lave o filtro antes de religar']
      },
      {
        id: 'ar-nao-liga',
        rotulo: 'Não liga',
        causas: ['Falta de energia no circuito', 'Pilhas ou controle com defeito', 'Falha na placa eletrônica'],
        antes: ['Confira o disjuntor do aparelho', 'Troque as pilhas do controle', 'Tente o botão manual da unidade interna'],
        alerta: 'Se o disjuntor desarmar de novo, deixe desligado.'
      }
    ]
  },
  refrigerador: {
    rotulo: 'Refrigerador',
    sintomas: [
      {
        id: 'gel-nao-gela',
        rotulo: 'Parou de gelar',
        causas: ['Termostato ou sensor com defeito', 'Falha no compressor ou no relé', 'Vazamento de fluido refrigerante', 'Condensador coberto de poeira'],
        antes: ['Confira a tomada e o ajuste de temperatura', 'Veja se a luz interna acende', 'Mantenha a porta fechada para conservar os alimentos']
      },
      {
        id: 'gel-so-congelador',
        rotulo: 'O congelador gela, a parte de baixo não',
        causas: ['Ventilador interno parado', 'Gelo bloqueando a passagem de ar', 'Falha no degelo automático', 'Alimentos tampando as saídas de ar'],
        antes: ['Afaste os alimentos das saídas de ar', 'Escute se o ventilador interno funciona', 'Procure gelo acumulado no fundo do congelador']
      },
      {
        id: 'gel-vaza',
        rotulo: 'Vaza água',
        causas: ['Dreno do degelo entupido', 'Bandeja traseira cheia ou trincada', 'Porta sem vedação'],
        antes: ['Seque o piso para evitar quedas', 'Veja se a água vem de dentro ou de trás', 'Confira se a porta fecha até o fim'],
        alerta: 'Se a água chegar à tomada, desligue o disjuntor antes de tirar o plugue.'
      },
      {
        id: 'gel-motor',
        rotulo: 'O motor não desliga',
        causas: ['Borracha da porta gasta', 'Termostato com defeito', 'Pouco espaço para ventilar', 'Condensador sujo'],
        antes: ['Prenda uma folha de papel na porta: se ela sair fácil, a borracha não veda', 'Afaste o aparelho da parede e do fogão', 'Confira o ajuste de temperatura']
      },
      {
        id: 'gel-barulho',
        rotulo: 'Faz barulho alto',
        causas: ['Aparelho desnivelado', 'Ventilador encostando em gelo', 'Desgaste no compressor'],
        antes: ['Veja se os pés estão firmes no piso', 'Afaste o aparelho da parede e de objetos', 'Grave um áudio ou vídeo do barulho']
      },
      {
        id: 'gel-gelo',
        rotulo: 'Acumula gelo demais',
        causas: ['Borracha da porta sem vedação', 'Falha no degelo', 'Porta aberta com frequência'],
        antes: ['Teste a borracha com uma folha de papel', 'Não use faca nem objeto pontudo para tirar o gelo', 'Desligue e deixe derreter com a porta aberta']
      }
    ]
  }
};

export const SINTOMA_OUTRO = { id: 'outro', rotulo: 'Outro problema ou não sei dizer' } as const;

export function acharSintoma(aparelho: AparelhoId, id: string) {
  return aparelhos[aparelho].sintomas.find(s => s.id === id);
}
