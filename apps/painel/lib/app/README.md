# `lib/app/` — o painel dentro de um app nativo e a distribuição dos apps

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | O que é |
|---|---|
| `android.ts` | Detecta o app (`window.__SINTETICA_APP__` ou sufixo `SinteticaApp/<plataforma>/<versão>` no user agent), lê `/painel/app/android.json` (versão do APK), formata o tamanho. Testes: `tests/unit/app-android.test.ts` |
| `distribuicao.ts` | Link direto do instalador do Windows (release mais nova do repositório público `gabrielsilva-sintetica/painel-a2a-desktop`) e versão mínima de cada app; serve também `/app-config.json` (`app/app-config.json/route.ts`, público: `middleware.ts`) |

Usado por `components/pwa/PwaDoPainel.tsx` e `lib/pwa/instalacao.ts` (dentro do app não se oferece "Instalar"; em computador com Windows o cartão vira "Baixar para Windows"). Contratos: `docs/integracoes/app-android.md` (Android) e `docs/integracoes/app-desktop-e-mobile.md` (Windows e o que os dois compartilham). Programa de Windows: `apps/desktop/`.
