# `components/pwa/` — o painel como aplicativo instalado (PWA)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Pedido do Gabriel (2026-10-28): ao abrir no celular ou no tablet, oferecer a instalação do painel, no modelo do Admin da IOCUS.

## Arquivos
| Arquivo | Onde monta | Para quê |
|---|---|---|
| `PwaDoPainel.tsx` | `app/layout.tsx` (raiz, depois do conteúdo) | Registra `public/sw.js` só em produção (em desenvolvimento, desregistra); guarda o `beforeinstallprompt` e ouve `appinstalled`; no celular e no tablet, 2,6 s depois de abrir (passada a abertura do Vega), mostra o cartão "Instale o Painel A2A". "Instalar" abre a instalação nativa do Chrome ou o passo a passo (Safari no iPhone/iPad, menu ⋮ nos outros). O X esconde até o fim da sessão |
| `pwa.module.css` | — | Cartão de vidro com filete roxo acima da barra inferior do celular, área segura respeitada |

## Conexões
- Regras e guarda do evento: `lib/pwa/instalacao.ts` (testes em `tests/unit/pwa-instalacao.test.ts`).
- Manifesto: `app/manifest.ts` (`/manifest.webmanifest`); ícones 192, 512 e maskable em `public/painel/brand/`; service worker `public/sw.js` (nunca guarda API nem HTML). `middleware.ts` libera `/manifest.webmanifest` e `/sw.js` sem sessão.

## Armadilhas
- O ouvinte fica no layout raiz: o Chrome dispara o evento uma vez por carregamento.
- Nunca `preventDefault()` no evento (esconderia a oferta nativa) e nada de `await` antes de `prompt()` (o Chrome exige o gesto).
- A instalação de verdade só se confirma no aparelho, com o painel publicado (HTTPS).
