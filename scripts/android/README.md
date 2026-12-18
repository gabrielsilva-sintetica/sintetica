# `scripts/android/` — build e publicação do APK do Painel A2A

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | Para quê |
|---|---|
| `build-apk.sh` | Gera o APK assinado de `apps/android`. Instala o que faltar sem custo (JDK 17 por apt no Linux; Android command-line tools e plataforma 35). Assina com `~/.sintetica/android/keystore.properties` (fora do Git). Entrega `sintetica-painel.apk` e `android.json` (versão, build, tamanho, sha256) em `apps/painel/public/painel/app/` ou na pasta dada. Roda igual na VPS e no Windows (Git Bash). `npm run android:apk` na raiz |
| `vps-publicar.sh` | Roda **na VPS** (timer `android-apk`, 30 em 30 min, `deploy/android-apk.timer`): se `apps/android` ou `scripts/android` mudaram na `main` desde o último APK publicado, sobe o build, compila, assina e publica APK + `android.json` na `main` (a Vercel serve). Clone próprio em `~/android-build/repo` |
| `deploy/` | Unidades systemd da VPS (`android-apk.service`, `android-apk.timer`) e o `instalar-vps.sh` |

## Conexões
- Projeto nativo: `apps/android/`. Download e botão: `apps/painel/components/pwa/`, `apps/painel/lib/app/android.ts`. Contrato: `docs/integracoes/app-android.md`.
- A chave de assinatura (`sintetica-release.jks`) mora em `~/.sintetica/android/` na máquina do Gabriel e na VPS, com cópia no cofre do painel (`painel.acessos`, nome `android-keystore`). Nunca no Git (R5).
