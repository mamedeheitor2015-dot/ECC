# Design system: Fonseca Metalúrgica

Fechado antes da programação. Qualquer mudança visual começa aqui e em `src/app/globals.css`.

## Ideia central

**O portão abre o site.** A visita começa diante de uma porta de enrolar fechada, com o nome da
empresa pintado nas lâminas, como nas fachadas do comércio brasileiro. A rolagem levanta a porta e
o título aparece atrás dela. Esse é o único gesto espetacular; o resto da página é calmo, largo e
direto, para quem quer resolver um portão.

## Cor

| Token | Hex | Papel | Contraste verificado |
| --- | --- | --- | --- |
| `aco` Aço Noite | `#10151F` | Hero, cena de estrutura, rodapé | Cal 16,7:1 |
| `cal` Cal | `#F4F5F2` | Fundo de leitura | Aço 16,7:1 |
| `azul` Azul Oficina | `#12358F` | Marca, navegação, controles, bloco de conserto | Cal 9,9:1 |
| `zinco` Zinco | `#C9D0D8` | Superfícies metálicas, fundo da cena do portão | Aço 11,7:1 |
| `brasa` Brasa | `#FF6A2B` | Só CTA de orçamento e ponto de solda | texto Aço 6,4:1 |

Brasa nunca recebe texto claro (2,6:1, reprova). Erros de formulário usam texto e ícone, não só cor.

## Tipografia

- **Barlow Condensed 700**: títulos. `clamp` de 40 a 56 px no celular e 64 a 120 px no computador,
  entrelinha 0,92, espaçamento -0,01em. Peso 600 em botões e rótulos.
- **Source Sans 3**: texto em 17 a 19 px, entrelinha 1,55, no máximo 62 caracteres por linha.
- Sem rótulo em caixa alta acima de títulos, sem palavra colorida dentro do título.
- Caixa alta só na pintura da porta 3D, porque é letreiro.

## Espaço, forma e profundidade

- 12 colunas, calha de 24 px, margem de 20 px (celular), 40 px (tablet) e 64 px (computador), largura máxima 1520 px.
- Seções com respiro de 88 a 176 px. Raio **zero** em tudo.
- **Dobra**: emenda entre seções com um filete claro e outro escuro, como chapa dobrada.
- Sombra apenas onde há peça física: botão (degrau de 4 px) e nada mais.

## Estados

- Botão: repouso com degrau de 4 px; hover avança 2 px; pressionado encosta (180 ms). Foco: contorno de 3 px com afastamento.
- Opção selecionada: preenchimento sólido e marca, nunca só cor.
- Campo com erro: borda grossa, mensagem com o que fazer, `aria-invalid`.

## Movimento

| Onde | O quê | Por quê |
| --- | --- | --- |
| Topo da página | Cordão de solda cresce com a rolagem | Mostra o progresso |
| Hero | Porta sobe e enrola | Revela o título |
| Portão | Abre e fecha por comando, corte mostra o mecanismo | Explica a peça |
| Estrutura | Peças encaixam e recebem ponto de solda | Explica a montagem |
| Interface | Menu, acordeão e etapas do formulário | Muda de estado |

Títulos e parágrafos não têm entrada animada. Com `prefers-reduced-motion`, a porta já nasce
aberta, as cenas mostram o estado final e não há rolagem suave.

## Celular

A porta abre sozinha ao carregar, em imagem, sem WebGL e sem prender a rolagem. As cenas de portão e
estrutura usam versão leve (sem sombras, resolução limitada) e só carregam perto da tela. O botão de
orçamento fica fixo embaixo e some quando o formulário aparece.

## Componentes

`Botao`, `CordaoDeSolda`, `Cabecalho`, `Hero`, `Seletor`, `CenaPortao`, `Sinais`, `Galeria`,
`CenaEstrutura`, `Trena`, `Orcamento`, `Localizacao`, `BotaoFixo`, `Rodape`.

## Referências pesquisadas

O acesso direto aos sites estava bloqueado no ambiente; as observações vêm das descrições
publicadas nos resultados de busca. Nada foi copiado.

1. [Ferrumpipe, por Cuberto](https://cuberto.com/projects/ferrumpipe/): estruturas de aço galvanizado; mostrar o processo, não só o produto pronto.
2. [Porfan Metalwork](https://www.framer.com/community/gallery/18457/): serralheria sob medida; biblioteca de materiais e acervo filtrável.
3. [Edelstahlschlosserei](https://www.framer.com/community/gallery/edelstahlschlosserei/): inox e estruturas; imersão sem esconder serviços e contato.
4. [iyO](https://www.awwwards.com/iyo-case-study-selling-the-worlds-first-audio-computer.html): vista explodida em 3D guiada pela rolagem no lugar de esquema estático.
5. [Exploded](https://www.framer.com/community/gallery/exploded/): rótulos que acompanham cada camada da peça.
6. [Fabricante de portas premium](https://freelancehunt.com/en/showcase/work/immersive-presentation-website-for-premium/2042786.html): uma cena por ideia, com luz de ambiente.
7. [Q Industrial](https://www.awwwards.com/inspiration/home-3d-motion-q-industrial): objeto industrial em 3D sincronizado com GSAP.
