# Design system

## Ideia

O hero é o desenho técnico de um galpão. A rolagem troca as linhas por aço, na ordem em que uma obra acontece.
O laranja vem do zarcão, a tinta de fundo que protege o aço, e tem uma função só: marcar a peça, a etapa ou a ação em foco.

## Referências

Pesquisa feita por busca. Os sites não puderam ser abertos neste ambiente, então serviram como princípio, não como modelo visual.

| Observação | Decisão |
|---|---|
| Serralheria alemã com narrativa 3D por rolagem que termina em vista interativa | A cena termina em peças selecionáveis |
| Tutorial da Codrops: a linha do tempo altera um valor e a cena redesenha só quando ele muda | Um número (`estado.s`) guia textos, câmera e peças; não há laço contínuo |
| Anúncios brasileiros de galpões abrem com preço e lista de serviços | O site abre com o processo e pede medidas |

## Cores

| Token | Valor | Uso |
|---|---|---|
| grafite | `#1c2125` | Texto, fundos escuros |
| grafite-2, grafite-3 | `#272d32`, `#3b444b` | Campos, botões sobre escuro |
| aco | `#5b666e` | Texto secundário no claro |
| aco-claro | `#a9b3ba` | Texto secundário no escuro |
| chapa, nevoa | `#d3d9dc`, `#e9edee` | Fundos claros |
| zarcao | `#f26a21` | Foco e ação. O texto sobre ele é sempre grafite |
| zarcao-escuro | `#a83c06` | Laranja legível sobre fundo claro |

## Tipografia

Archivo variável nos títulos, com o eixo de largura aberto (108% a 125%), pesado e horizontal como uma viga. Inter no texto.
Em "Vão livre", a largura da letra vai de 62% a 125% e empurra os pilares: o texto demonstra o conceito.

Escala: `titulo-1` (hero), `titulo-2` (seções), `titulo-3` (subtítulos), `corrido` (máximo de 34em). Sem rótulos em caixa alta acima dos títulos.

## Espaço e grid

12 colunas, margem de 1,25 a 5 rem, 6 a 13 rem entre seções. Cantos de 3 px. Seções se separam por cor de fundo, não por cartões.

## Movimento

- Rolagem (GSAP): cada animação explica algo. O desenho vira peça, a solda percorre a junta, a treliça desce no apoio, o portão fecha.
- Resposta (CSS e Motion): botões, abas, menu e estados do formulário, entre 0,18 e 0,6 s.
- A rolagem é a nativa do navegador. Nada a captura.

## Estados do formulário

| Estado | Resposta |
|---|---|
| Campo inválido | Mensagem que diz como corrigir; foco no primeiro erro |
| Enviando | Botão desativado com indicador |
| Falha | Aviso com telefone; os dados ficam preenchidos |
| Enviado | Resumo do pedido e opção de fazer outro |

## Quando o 3D não aparece

Movimento reduzido, economia de dados, menos de 4 GB de memória ou 4 núcleos, tela com menos de 480 px de altura, falta de WebGL 2 ou falha da GPU.
Nesses casos as etapas viram desenhos SVG gerados das mesmas medidas, com a mesma lista de peças. Sem JavaScript, o conteúdo e o formulário continuam funcionando.
O 3D só é baixado no primeiro gesto ou, no computador, 3,5 s depois da página pronta.
