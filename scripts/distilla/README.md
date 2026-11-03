# scripts/distilla — conferência e publicação da Distilla gerenciada (VPS, sem IA)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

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
