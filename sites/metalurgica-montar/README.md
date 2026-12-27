# Site da Metalúrgica Montar

Site institucional de página única, em português, feito para gerar pedidos de orçamento.
Next.js com exportação estática, TypeScript, Tailwind CSS, GSAP, Motion e React Three Fiber.

## Rodar

```bash
npm install
npm run dev                 # desenvolvimento
npm run build               # gera out/
npm run servir              # abre out/ em http://localhost:4173, com envio de formulário simulado
npm test                    # validação do formulário e geometria
npm run test:navegador      # ponta a ponta sobre out/ (precisa do Playwright)
```

`npm run dev` não recebe o formulário: o envio cai na mensagem de erro. Use `npm run servir` para testar o fluxo.

## Publicar na Netlify

Endereço atual: <https://montarestruturas.netlify.app>, enviado pela API, sem ligação com o repositório: um push não atualiza o site.
A Netlify recusou todos os nomes testados que contêm "meta" (como `metalurgica-montar`).
Os cabeçalhos ficam em `public/_headers`, para valerem também nesse tipo de envio.
Confira também a aba de spam dos formulários: o pedido de teste caiu lá.

1. Crie um site apontando para o repositório, com `sites/metalurgica-montar` como diretório base. O `netlify.toml` cuida do resto.
2. Em **Forms**, ative a detecção de formulários e faça um novo deploy. O formulário `orcamento` aparece na lista.
3. Ainda em **Forms**, cadastre o e-mail que deve ser avisado a cada pedido.
4. Envie um pedido de teste, com anexo, no endereço publicado e confira se ele chegou.
5. Quando houver domínio próprio, defina `NEXT_PUBLIC_SITE_URL` (ex.: `https://exemplo.com.br`) e publique de novo.

O envio usa Netlify Forms. Em outra hospedagem, troque `enviarOrcamento` em `src/lib/orcamento.ts`.
Sem `NEXT_PUBLIC_SITE_URL` nem a variável `URL` da Netlify, o build avisa sobre `metadataBase` e o site sai sem endereço canônico.

## Editar

| O quê | Onde |
|---|---|
| Nome, telefone, endereço, mapa | `src/lib/empresa.ts` |
| Fotos de obras (só reais e autorizadas) | `src/lib/obras.ts` e `public/obras/` |
| Campos e regras do formulário | `src/lib/orcamento.ts` e `public/__forms.html` |
| Medidas e peças do galpão 3D | `src/lib/galpao.ts` |
| Câmera da cena | `src/lib/camera.ts` |
| Ilustrações dos serviços | `scripts/cenas.html`, depois `npm run imagens` |
| Imagem de compartilhamento | `node scripts/gerar-og.mjs`, depois de `npm run build` |

Com `obras` vazio, a seção de portfólio não aparece. As decisões visuais estão em [DESIGN.md](DESIGN.md).
