# Índice do site sinteticasolutions.com.br

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

> Leitura integral feita em **2026-10-27** (navegador embutido, DOM completo com `textContent`, mais `curl` para `robots.txt`, `sitemap.xml`, cabeçalhos e rotas candidatas), cruzada com o código-fonte em `C:\dev\sintetica_site` (`main`, ponta `0604962`, 2026-10-25). Domínio canônico: **`https://www.sinteticasolutions.com.br`** (o domínio sem `www` responde `308` para o `www`). Hospedagem: Vercel (cabeçalho `Server: Vercel`, região `gru1`).
>
> Regra de leitura: o que está em `01_conteudo_por_pagina.md` é o que o **site diz**. O que os repositórios **comprovam** fica em `03` e `06`. Valem `06_respostas_do_gabriel_2026-10-27.md` e `00_a_sintetica_em_uma_pagina.md` sobre sócios, clientes e situação contratual.

## Por que a leitura anterior foi rasa
- A home usa **revelação por rolagem** (`reveal`): o texto das seções existe no HTML, mas `innerText` e `get_page_text` devolvem só a primeira dobra (hero + faixa de clientes). Só `textContent` (ou o código-fonte) entrega as sete dobras.
- Os cases e os diálogos de demonstração do Zombee estão em componentes animados; o texto também está no DOM, mas fora da dobra visível.
- Havia duas páginas que a leitura anterior não citou: **`/drarosana`** e **`/perguntas-frequentes`** (ambas no `sitemap.xml`).

## Páginas e rotas lidas

| # | URL | Título (`<title>`) | Descrição (`meta description`) | Status de leitura |
|---|---|---|---|---|
| 1 | `/` | SINTETICA Solutions \| Automation Studio | Máquina de soluções e plataformas sob medida, do MVP funcional à operação real. | **Lida na íntegra** (8 seções + cabeçalho + rodapé), DOM e código |
| 2 | `/sistemas` | Sistemas \| SINTETICA Solutions | Máquina de soluções e plataformas sob medida, do MVP funcional à operação real. | **Lida na íntegra** (hero, 2 cases, convite), DOM e código |
| 3 | `/zombee` | Zombee \| SINTETICA Solutions | Agente conversacional que conecta pessoas, dentro e fora da empresa, pelo WhatsApp. | **Lida na íntegra** (conceito, demonstrações, 2 cases, convite), DOM e código; os três roteiros de demonstração e o diagrama vieram do código |
| 4 | `/seu-site-novo` | Seu Site Novo em até 5 Dias \| SINTETICA Solutions \| SINTETICA Solutions (sufixo duplicado) | Não tem site ou precisa renovar o seu? Sites criados para ajudar o seu negócio. Entrega ágil, com design atualizado e foco em crescimento comercial. | **Lida na íntegra** (hero, diferencial, formulário, garantia), DOM e código |
| 5 | `/perguntas-frequentes` | Perguntas Frequentes \| SINTETICA Solutions | Respostas sobre a SINTETICA Solutions: propósito, prazos de entrega, agente de atendimento 24/7 e contato com os diretores. | **Lida na íntegra** (4 perguntas; todas já abertas, não há acordeão) |
| 6 | `/drarosana` | Lipedema: o que é, sintomas e tratamento \| Dra. Rosana Amato | Lipedema nas pernas e nos braços: o que é, quais são os sintomas, como tratar e se tem cura. Tire suas dúvidas e fale com a Dra. Rosana Amato pelo WhatsApp. | **Lida na íntegra** (11 blocos), DOM; é página de **terceiro** feita pela Sintetica |
| 7 | `/robots.txt` | — | Libera todos os agentes, citando Googlebot, Bingbot, **GPTBot, ClaudeBot, PerplexityBot, CCBot**, facebookexternalhit, Facebot, Twitterbot, WhatsApp, LinkedInBot, TelegramBot; aponta o sitemap | Lida |
| 8 | `/sitemap.xml` | — | 6 URLs (acima). Prioridades: `/` 1.0; `/sistemas` e `/zombee` 0.8; `/drarosana` e `/seu-site-novo` 0.7; `/perguntas-frequentes` 0.6. `lastmod` de 2026-10-20 (FAQ: 2026-10-22). Frequência: semanal nas três principais, mensal nas demais | Lida |

## Âncoras internas (todas visitadas)
- Home: `#inicio`, `#proposito`, `#solucoes`, `#sistemas`, `#agente`, `#performance`, `#contato`.
- `/zombee`: `#zombee-conceito`, `#zombee-demonstracao`, `#sao-jose-viagens`, `#via-permuta`, `#zombee-convite`.
- `/sistemas`: `#maquina-de-software`, `#real-olimpico`, `#iocus-park`, `#convite`.
- `/seu-site-novo`: `#inicio`, `#diferencial`, `#briefing`, `#contato`.
- `/drarosana`: `#inicio`, `#o-que-e`, `#sintomas`, `#regioes`, `#tratamento`, `#tem-cura`, `#como-tratar`, `#outros-cuidados`, `#nas-pernas`, `#nos-bracos`, `#emagrecimento`, `#celulite`.

## Rotas que **não existem** (404 confirmado)
`/sobre`, `/cases`, `/servicos`, `/contato`, `/obrigado`, `/blog`, `/politica-de-privacidade`, `/uploads`, `/llms.txt`. Não há página de política de privacidade, termos de uso nem contrato apesar de o site coletar dados (formulário de `/seu-site-novo`).

## Rotas técnicas e comportamentos não visíveis
- `POST /api/briefing` (GET responde `405`): recebe o formulário de `/seu-site-novo`.
- `GET /uploads/briefings/<arquivo>`: rota que serve os anexos enviados no briefing.
- **Negociação de conteúdo para IA**: qualquer rota responde em Markdown quando a requisição traz `Accept: text/markdown` (código em `lib/markdownAgent.ts`, `middleware.ts`). Há versões para `/`, `/sistemas`, `/zombee`, `/drarosana`, `/seu-site-novo`. **Algumas divergem do texto visível** (ver `06`, seção de inconsistências).
- `GET /404x` e demais rotas inexistentes caem em `app/not-found.tsx`.
- Cabeçalhos de segurança aplicados a tudo: HSTS (com `preload`), CSP (`default-src 'self'`, scripts com `'unsafe-inline'` e `https://vercel.live`), `X-Frame-Options: DENY`, COOP/COEP/CORP.
- Arquivos legados em `public/`: `agent-markdown.php`, `indexnow.php`, `61825832a82049e29a8a7604be475658.txt` (chave de verificação IndexNow), `og-image.png/jpg`, `twitter-image.png`.

## Links externos presentes no site
- WhatsApp dos dois diretores (`wa.me`), em todo o site.
- Rodapé "Resumir com IA": ChatGPT, Claude e Perplexity com o pedido pré-preenchido "Resuma o que a SINTETICA Solutions faz e para quem" + a URL do site.
- Em dados estruturados (`sameAs`): Instagram `sinteticasolutions`, LinkedIn `company/sintetica-solutions`, GitHub `sinteticabr`. **Não há ícones de rede social no rodapé**; só aparecem no JSON-LD.
- `/drarosana`: WhatsApp da médica (três mensagens pré-preenchidas diferentes) e link de volta ao site.

## Divergências com `06_respostas_do_gabriel_2026-10-27.md` (vale o 06)
- O 06 registra que a leitura automática "não retornou clientes, preços nem sócios". Agora está confirmado: **o site mostra clientes (6 nomes), cases com números e dois diretores com cargo**; continua **sem nenhum preço** (só `priceRange: "$$$$"` no JSON-LD).
- O 06 e o `00` tratam **DOIZ** como prospect e **K2CON** como projeto recém-iniciado; o site põe os dois na faixa "Clientes e resultados". Isso não é erro de leitura: é posicionamento público (06: "sempre apresentados como clientes … prova social"). Registrado em `03`.
- O site cita **Real Olímpico** (marca da Áurea Custódia) e **não cita a Áurea Custódia**, nem **FENSOR**, nem **BrainTune**, nem **Track n Field**, nem **AEON**, nem Laks/Adriano.
- Nova informação: **Dra. Rosana Amato** (`/drarosana`) é cliente/projeto não listado no 06. Situação contratual desconhecida (pergunta aberta em `06_conceito_do_site_e_tecnologia.md`).
