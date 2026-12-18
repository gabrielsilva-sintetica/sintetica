# Android na VPS (conferir telas como no celular e no APK)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Android 15 de verdade em Docker (redroid) na VPS, sem KVM, com o WebView do sistema (o motor do APK). Nasceu em 31/10/2026
para achar por que a galáxia sumia ao arrastar no celular; o emulador do navegador do desktop não mostrava o defeito.

| Arquivo | O que faz |
|---|---|
| `subir-android.sh` | instala o binder (módulos extras do kernel), sobe o container `android-teste`, abre o WebView no painel local e expõe o DevTools em `127.0.0.1:9333` |
| `galaxia-toque.mjs` | modo toque, login de teste, arraste com toque do Android (`adb input swipe`), e para cada momento duas imagens: a tela do Android (`screencap`) e a pintura do navegador (DevTools) |

Passo a passo (na VPS, com o painel servido em `127.0.0.1:3155` por `next start`):
1. `bash scripts/android-na-vps/subir-android.sh 3155`
2. `node scripts/android-na-vps/galaxia-toque.mjs`
3. `docker stop android-teste` ao terminar (8 GB de teto; a VPS é dividida com os outros chats).

O que se sabe do ambiente:
- Sem KVM, o emulador oficial do Android não serve; o redroid usa o kernel da VPS.
- Android 13 não abre o Chromium novo (falta `ashmem` no kernel 6.8); o 15 abre.
- O Chromium para Android (snapshot do Google) abre, mas a GPU emulada cai em página pesada (tela preta, "Device is lost"). O WebView 128 da imagem pinta certo: use ele.
- O redroid não tem tela de toque: o script liga o modo toque pelo DevTools (`pointer: coarse` passa a valer).
- Depois de pinça pelo DevTools, a tela do Android às vezes alterna entre dois quadros de momentos diferentes (HUD com zoom diferente): conferir zoom pela pintura, não pelo `screencap`.

## Conexões
`docs/memorias/2026-10-31--claude-code--galaxia-toque-android.md` (o achado), `agentes/spider/TREINAMENTO.md` (receita), `agentes/distilla/02_estudos/02_fundamentos-e-receitas/04_receitas_e_snippets.md` §15 (regra de front-end), `apps/painel/components/pecas/decodificar.ts` (a correção).
