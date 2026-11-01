# `public/painel/app/` — downloads do app Android

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | O que é |
|---|---|
| `sintetica-painel.apk` | APK assinado mais novo (gerado por `scripts/android/build-apk.sh`; a VPS republica sozinha) |
| `android.json` | `versao`, `build`, `url`, `tamanho`, `sha256`, `commit`, `publicado`: lido pelo botão de download e pelo próprio app para saber se há versão nova |
| `icone-android-128.webp`, `icone-android-256.webp` | Ícone do app Android com canal alfa (128 e 256 px, WebP) exibido no ramo Android do cartão "Instale o Painel A2A" (`components/pwa/PwaDoPainel.tsx`) |
| `icone-android-128.png`, `icone-android-256.png` | Reserva em PNG com canal alfa (128 e 256 px) do ícone do cartão Android |

Pública (o middleware libera `/painel/*`). Não edite à mão. Contrato: `docs/integracoes/app-android.md`.
