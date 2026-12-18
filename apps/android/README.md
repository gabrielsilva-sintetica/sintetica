# `apps/android/` — APK do Painel A2A

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Casco nativo mínimo (Kotlin + WebView, 0,33 MB) que carrega o painel de produção em tela cheia e acrescenta voz, notificações, deep links, atalhos, offline e atualização automática. Substitui o PWA no Android (mesmo botão de download). Escolha da via, contrato e atualização: `docs/integracoes/app-android.md`.

## Arquivos
| Caminho | O que é |
|---|---|
| `versao.properties` | Fonte única de `versao`, `build` (sobe a cada APK novo) e `urlDoPainel` |
| `settings.gradle.kts`, `build.gradle.kts`, `gradle.properties`, `gradlew*`, `gradle/` | Projeto Gradle (AGP 8.7.3, Kotlin 2.0.21, Gradle 8.10.2 pelo wrapper). Fica fora dos workspaces do npm (sem `package.json`) |
| `app/` | O módulo do app (ver `app/README.md`) |
| `local.properties` | Caminho do SDK desta máquina (não vai ao Git) |

## Como gerar
`bash scripts/android/build-apk.sh` (raiz do repositório). Assina com `~/.sintetica/android/keystore.properties`. Na VPS roda sozinho (`scripts/android/vps-publicar.sh`).

## Conexões
Painel (botão e detecção): `apps/painel/components/pwa/`, `apps/painel/lib/app/android.ts`. Saída: `apps/painel/public/painel/app/`.
