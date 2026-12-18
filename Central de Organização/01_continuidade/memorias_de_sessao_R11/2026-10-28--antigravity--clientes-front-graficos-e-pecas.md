# Front da seção Clientes: gráficos, elementos e peças Gemini — memória do agente

- **Data:** 2026-10-28 · **Agente:** antigravity (Gemini) · **Projeto/branch:** `painel-a2a`, `feat/clientes-front-antigravity` (worktree `C:\dev\Sintetica-wt\clientes-front-antigravity`)

## 1. Estado em uma tela
- **Pronto, testado e aplicado nas telas:**
  - 5 gráficos em código puro SVG/Canvas (`FunilEsteira`, `DistribuicaoTemperatura`, `TarefasPorDia`, `AnelProgresso`, `RitmoVega`) com `graficos.module.css` (Contrato 09).
  - Peças Gemini: textura 4K do herói do Cliente (master 3840×2160 e derivados AVIF/WebP) e loop Veo do Vega "lendo o Drive" (loop 4s 720p @ 24fps WebM/MP4). Ambas registradas na coleção `componentes` do Supabase via RPC `painel.put_records`.
  - Aplicados diretamente em `Carteira.tsx`, `ClienteDetalhe.tsx` e `Crm.tsx`. Nenhum componente ficou sem uso.
  - Capturas de tela antes e depois em 1440×900 e 375×812 registradas em `docs/diario/execucoes/capturas/`.
  - Typecheck limpo e 266/266 testes vitest verdes (18 arquivos).
- **Território respeitado:** `Selos.tsx`, estados vazios, `api.ts`, `hooks.ts`, `types.ts` e `packages/ui` permaneceram intactos.

## 2. Decisões e o porquê
- **Gráficos em código sem biblioteca externa pesada:** Contratos 09 e 11 estipulam Next.js 16 + React 19 com SVG/Canvas sob demanda, sem inchar o bundle de primeira carga.
- **Resolução 4K conferida com ffprobe:** O original do herói foi renderizado em 3840×2160 (salvo fora do Git em `C:\dev\_painel_assets_originais\clientes\`), e derivados leves em AVIF e WebP (ambos ≤ 1.5 MB) no Git.
- **Loop do Vega lendo o Drive:** Seamless loop de 4.0s (96 frames @ 24fps) codificado em WebM (VP9, 302 KB) e MP4 (H.264, 283 KB) com pôster WebP (97 KB), acionado quando a rotina está em execução.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- A porta da API de CRM local é `8099` e o banco Postgres no Docker é `crm-api-pg` na porta `55433`.
- Registro em coleções no banco Supabase: a tabela real no schema `painel` é `records` associada a `collections`, e a função RPC `painel.put_records` gerencia chaves únicas, tags e auto-criação da coleção.
- No Vitest, a lista de diretórios do teste `sem-mock-fora-da-demonstracao.test.ts` valida as rotas em `app/(painel)` e precisava incluir `clientes`.
- Ao rodar Playwright em Windows, `chromium.launch({ channel: 'msedge', headless: true })` funciona perfeitamente sem exigir download avulso do Chrome.

## 4. Como continuar (próximos passos exatos)
1. Fazer o merge desta branch (`feat/clientes-front-antigravity`) e de `feat/clientes-front-geradores` na branch de integração `feat/painel-clientes-crm`.
2. Publicar backend no Fly e front na Vercel e validar em produção.

## 5. Pendências e riscos
- Nenhuma pendência na frente de gráficos e peças Antigravity.

## 6. Ligações
`[[2026-10-28--claude-code--clientes-crm]]`, `docs/diario/execucoes/C2c-clientes-front-antigravity--MD_EXECUCAO.md`, `painel/contratos/09_identidade_visual_e_front.md`, `painel/contratos/11_geracao_de_midia_e_frontend.md`.
