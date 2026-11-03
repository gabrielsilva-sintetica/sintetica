# scripts/distilla — conferência e publicação da Distilla gerenciada (VPS, sem IA)

Ordem do Gabriel (03/11): recriar a Distilla como agente gerenciado "nos mesmos moldes exatos de nuances" do VEGA e do Edwin, com "TUDO CONECTADO". A Distilla gerenciada (Claude Platform, conta do Fernando) edita no repositório montado na sessão e empurra um ramo `distilla/<nome>`; o build, os testes e a publicação rodam aqui, pela fila da VPS (o Atlas pede com `pedir_a_vps`, agente `atlas`, tipo `comando`). Agente, skills e testes: `agentes/camadas-piloto/README.md`, seção da Distilla.

| Arquivo | Para quê |
|---|---|
| `conferir-e-publicar.sh distilla/<nome> [--build] [--publicar]` | cópia própria em `~/build/distilla-gerenciada`, junta o ramo com a main atual (conflito = para), `npm ci` só quando o `package-lock.json` muda, typecheck e testes do painel (e do `packages/vega` e `packages/ui` quando mudaram), `next build` com `--build`, e com `--publicar` empurra o resultado na main (a Vercel publica) e apaga o ramo |
| `conferir-tela.mjs <rota> [--texto "..."] [--esperar-min 8]` | abre a tela publicada (`https://sintetica-painel-olive.vercel.app`) em 375, 768 e 1440 px com a sessão do painel; com `--texto`, espera a Vercel publicar até o texto aparecer; mede estouro horizontal e alvos de toque abaixo de 24 px e salva as capturas em `~/.sintetica/distilla/conferencias/<carimbo>/` |

Rodar à mão na VPS: `cd /srv/sintetica/sintetica && bash scripts/distilla/conferir-e-publicar.sh distilla/<nome> --publicar`, depois `cd ~/build/distilla-gerenciada && node scripts/distilla/conferir-tela.mjs /rota --texto "..."`.

## Conexões
- GitHub pela chave SSH da VPS (`git@github.com:gabrielsilva-sintetica/sintetica.git`), autor `gabrielsilva-sintetica`.
- Vercel: publica a partir da main (projeto `sintetica-painel`).
- Playwright e o Chromium de `~/.cache/ms-playwright` da VPS.
