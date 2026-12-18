# `apps/android/app/` — módulo do app

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | O que faz |
|---|---|
| `build.gradle.kts` | applicationId `ai.sintetica.painel`, minSdk 26, targetSdk 35, release com R8, assinatura pela chave fora do Git; só 4 dependências (core, activity, splashscreen, work) |
| `proguard-rules.pro` | mantém a ponte JS |
| `src/main/AndroidManifest.xml` | permissões (internet, microfone, notificações, instalar pacotes), deep link `sintetica://`, atalhos, receptor da instalação |
| `.../MainActivity.kt` | WebView em tela cheia: cookies, voz, offline, botão voltar, recuperação se a WebView cair, rede |
| `.../Links.kt` | `sintetica://` → URL do painel |
| `.../PonteDoApp.kt` | `window.SinteticaNativo` e `window.__SINTETICA_APP__` |
| `.../Avisos.kt`, `AvisosWorker.kt` | notificações e a leitura dos avisos a cada 15 min |
| `.../Atualizador.kt` | atualização do app: lê `android.json`, baixa, confere sha256, instala (ou notifica) |
| `src/main/assets/offline.html` | tela sem conexão |
| `src/main/res/` | ícone adaptativo e splash da marca (a partir de `public/painel/brand/icon-maskable-512.png`), tema escuro, atalhos |
