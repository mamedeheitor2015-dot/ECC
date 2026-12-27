# Site da Fonseca Metalúrgica

Site institucional de quatro páginas (início, portões, portas de enrolar e estruturas), exportado como HTML estático.
A direção visual está em [DESIGN.md](DESIGN.md).

## Rodar e publicar

Requer Node.js 22.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # mensagens do WhatsApp e validação do formulário
npm run typecheck
npm run build      # gera a pasta out/
npm run preview    # serve a pasta out/
```

**Netlify**: importe o repositório, defina *Base directory* como `sites/fonseca-metalurgica` e publique. O `netlify.toml` já traz comando, pasta e cache.

**Vercel**: importe o repositório e defina *Root Directory* como `sites/fonseca-metalurgica`. O Next.js é detectado sozinho.

O domínio usado em sitemap, canonical e Open Graph vem da própria hospedagem. Em outro servidor, defina
`NEXT_PUBLIC_SITE_URL=https://seu-dominio` antes do build.

## Onde mudar cada coisa

| O quê | Arquivo |
| --- | --- |
| Telefone, endereço, Instagram | `src/dados/empresa.ts` |
| Serviços do formulário e sinais de defeito | `src/dados/servicos.ts` |
| Fotos de obras e dúvidas frequentes | `src/dados/conteudo-cliente.ts` |
| Cores, letras e espaços | `src/app/globals.css` |
| Ilustrações e textos alternativos | `src/dados/imagens.ts` |

As seções **Obras** e **Dúvidas** já existem, mas ficam ocultas enquanto as listas estiverem vazias.

## Falta confirmar com o cliente

- Razão social e CNPJ (para o rodapé).
- Logotipo e cores oficiais. O nome aparece hoje em letra comum, inclusive na porta 3D.
- Horário, área atendida, marcas de motor, prazos e garantia.
- Fotos de obras em alta e quais clientes podem ser citados.
- Autorização para contar a história do fundador.
- Respostas para as dúvidas frequentes.
- As explicações gerais de como portão, porta e estrutura funcionam, e a lista do que medir antes do orçamento.

## Imagens e 3D

Nenhuma imagem é foto da empresa: todas são ilustrações genéricas e estão legendadas assim.

- `arte/cenas.py`: cenas renderizadas em Blender/Cycles (`pip install bpy pillow`).
- `arte/pintura.py`: letreiro pintado da porta. Troque aqui quando o logotipo chegar.
- `arte/capturar-posteres.js`: pôsteres tirados das próprias cenas 3D.
- `arte/exportar.py`: gera os WebP e a imagem de compartilhamento.

As três cenas em tempo real são geradas por código, sem arquivos de modelo. Por isso não há Draco nem Meshopt: não existe malha para baixar.
Cada cena só carrega perto da tela, só desenha quando algo muda e dá lugar a uma imagem se não houver WebGL ou
placa de vídeo. Para testar sem placa de vídeo, acrescente `?forcar3d` ao endereço.

## Bibliotecas

| Biblioteca | Uso |
| --- | --- |
| Next.js, React, TypeScript | Páginas estáticas e indexáveis |
| Tailwind CSS 4 | Aplicação dos tokens |
| Three.js 0.182, React Three Fiber | Porta, portão e estrutura. A versão é fixa: as mais novas emitem aviso de `THREE.Clock` com o Fiber atual |
| GSAP e ScrollTrigger | Cenas ligadas à rolagem e câmera do portão |
| Motion (novo nome do Framer Motion) | Menu, galeria, formulário e cordão de solda |
| Lucide | Ícones |
