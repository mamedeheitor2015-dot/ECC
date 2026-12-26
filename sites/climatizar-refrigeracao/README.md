# Climatizar Refrigeração

Site institucional em Next.js, TypeScript e Tailwind CSS, com cena 3D em React Three Fiber.

## Rodar

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run build && npm start
```

Requer Node.js 20.9 ou mais novo (22.6 ou mais novo para `npm test`).

## Publicar

1. Na hospedagem, aponte a raiz do projeto para `sites/climatizar-refrigeracao`. O formulário precisa de um servidor Node.js, então exportação estática não serve.
2. Defina as variáveis de `.env.example`:
   - `NEXT_PUBLIC_SITE_URL`: endereço final do site. É lida no build e alimenta canonical, sitemap e imagem de compartilhamento.
   - Destino dos pedidos: e-mail pelo Resend, webhook, ou os dois.
3. Faça um novo build e envie um pedido de teste pelo formulário.

Sem destino configurado, o formulário mostra um erro e indica o telefone. Ele nunca confirma um pedido que não foi entregue.

## Confirmar com a empresa antes de publicar

- Atende casas e comércios, e só refrigerador e ar-condicionado.
- A ordem do atendimento descrita no site: contato, horário por telefone, avaliação, orçamento.
- O retorno dos pedidos do formulário é feito por telefone.
- A divisão dos períodos: manhã das 7h às 12h, tarde das 12h às 18h.
- O texto da política de privacidade, em `src/app/privacidade/page.tsx`.

## Onde mudar

| O quê | Arquivo |
| --- | --- |
| Telefone, endereço, horário | `src/content/empresa.ts` |
| Sintomas, causas e verificações | `src/content/sintomas.ts` |
| Textos das peças do split | `src/content/pecas.ts` |
| Dúvidas (também alimentam o SEO) | `src/content/duvidas.ts` |
| Cores, tipografia, componentes | `src/app/globals.css` |
| Modelo 3D, luz, enquadramento | `src/components/cena/` |

## Sistema visual

A cor é temperatura. Coral `#ff6a55` marca calor, defeito e a ação de ligar. Azul `#0b2c6b` e gelo `#eff6fa` marcam frio e resolução. Toda a tipografia é Manrope, hospedada no próprio site.

A cena 3D só carrega no primeiro gesto do visitante ou 3,5 segundos depois da página pronta. Movimento reduzido, economia de dados, pouca memória e celular deitado recebem uma versão estática. Se o aparelho não acompanhar, a cena dá lugar às imagens.

Para abrir a cena em qualquer máquina, use `/?cena=3d`. Depois de mudar o modelo, a luz ou o enquadramento, rode `scripts/gerar-posters.mjs` para atualizar as imagens estáticas e a de compartilhamento.

## Prévia em arquivo único

```bash
npm run build && node scripts/gerar-arquivo-unico.mjs climatizar.html
```

Gera um HTML com o site inteiro, que abre sem servidor e sem internet. O formulário valida os campos, mas avisa que nada foi enviado. Para publicar, use o projeto Next.js.
