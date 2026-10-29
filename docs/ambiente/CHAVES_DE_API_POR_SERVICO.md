# Chaves de API por serviço: o que cada uma é, o que custa e para que serve

> Para o Gabriel e para o Vega (a seção 5 entra na BASE pelo `ACESSOS_E_CAMINHOS.md`). Só nomes de variável, nunca valores.
>
> Estudo de 2026-10-29. "Conferido" = visto na conta ou testado; "[não verificado]" = fonte pública, ainda não conferido na conta.

## 1. A regra que vale para quase todos
Assinatura do app (Claude Max, ChatGPT Plus/Pro, Google AI Pro, SuperGrok) e chave de API são **duas contas diferentes**:
- **Assinatura** = uso pela interface (site, app, Claude Code interativo), com teto por semana ou por hora.
- **Chave de API** = uso por programa (o Vega, um script, um bot), **cobrado por token**, à parte.

Há duas exceções:
- Alguns planos dão um **crédito mensal de API** (Claude Max).
- No Cursor, a "chave de API" serve para **disparar agentes** que gastam o uso do plano.

## 2. Serviço por serviço
| Serviço | Variável | O que a chave faz | Quem paga | Conferido |
|---|---|---|---|---|
| **Anthropic (Claude)** | `ANTHROPIC_API_KEY` | É a do **Vega** (o agente do painel) e de qualquer automação com a API do Claude ou o Agent SDK | Cobrança por token no **Console da Anthropic**, separada do Claude Max. O Max inclui um **crédito mensal de API**, que vale para app próprio, Agent SDK e `claude -p` com chave do Console ligado. Não vale para o Claude Code interativo nem para o app. O crédito não acumula de um mês para o outro [valor exato não verificado] | chave em uso pelo Vega (Fly); o gasto aparece na tela Custos e no teto por usuário |
| **Claude Code (assinatura)** | nenhuma (login `claude /login`) | Agente de código no terminal, contas do rodízio | Assinatura Max (limite de 5 h e semanal); não usa a chave de API | sim (rodízio `a2a contas`) |
| **Cursor** | `CURSOR_API_KEY` | **Não é chave de modelo:** dispara e controla os **Cloud Agents** (VM do Cursor que edita o repositório e abre PR), lista modelos e repositórios | Gasta o **uso incluído do plano Super** (semanal) e, depois, os **créditos** da conta (US$ 27,32 em 29/10, com auto top-up). O limite de uso adicional está "Not set" | sim: `/v1/me`, `/v1/models`, `/v1/repositories` respondem; disparar exige trocar o Privacy Mode (Legacy) |
| **xAI (Grok API)** | `XAI_API_KEY` (ainda não criada) | Modelos Grok por programa (texto, imagem do Grok Imagine). Criada na mesma tela do Cursor (tipo "Grok API", `xai-…`) ou no console.x.ai | Cobrança por token no console.x.ai, **separada do SuperGrok**. A assinatura dá o uso no grok.com e nos apps, não tokens de API [não verificado no console] | a tela de chaves mostra uma chave "Grok App Preview" (Grok API) criada em 15/09 |
| **OpenAI (GPT)** | `OPENAI_API_KEY` (não existe ainda) | Modelos GPT por programa | Cobrança por token na **plataforma da OpenAI** (platform.openai.com), pré-paga, **separada do ChatGPT Plus/Pro**. Nenhum plano do ChatGPT inclui API [conferir na conta] | falta o Gabriel entrar na plataforma |
| **Google (Gemini API)** | `GEMINI_API_KEY` (não existe ainda) | Modelos Gemini por programa (texto, imagem, vídeo) | Chave do Google AI Studio grátis, com limite. O nível grátis pode ser usado para treinar os modelos do Google; o pago, por token, não. O Google AI Pro/Ultra pode dar crédito mensal do Google Developer Program [fontes divergem] | falta o Gabriel entrar no AI Studio |
| **Google (Drive)** | `GOOGLE_DRIVE_CLIENT_ID`, `_SECRET`, `_REFRESH_TOKEN` | **Acesso**, não modelo: o painel e o Vega leem e gravam no Drive | Grátis | sim |
| **GitHub** | `GITHUB_TOKEN` / `GITHUB_READ_TOKEN` | **Acesso** aos repositórios (ler, escrever, PR). O 2FA da conta tem códigos de recuperação no Vault (`github_sintetica_recovery_codes`) | Grátis | sim |
| **Vercel** | `VERCEL_TOKEN` | **Acesso**: publicar e ler os deploys da interface | Plano da Vercel | sim |
| **Fly** | `FLY_API_TOKEN` | **Acesso**: publicar a API e o Vega | Uso da máquina | sim |
| **Supabase** | `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `PAINEL_DATABASE_URL` | **Acesso** ao banco do painel (os Grok Bots pelas funções RPC) | Plano do Supabase | sim |

## 3. Três tipos de "chave", na prática
1. **Chave de modelo, cobrada por token:** Anthropic, OpenAI, xAI e Gemini. Cada chamada custa. Precisa de teto e de acompanhamento (tela Custos para o Vega).
2. **Chave que usa o plano:** Cursor. Dispara trabalho que consome o uso semanal do plano e depois os créditos. Precisa de limite de uso adicional definido.
3. **Chave de acesso:** GitHub, Drive, Vercel, Fly e Supabase. Não gera custo de modelo, só dá permissão para ler, gravar e publicar.

## 4. O que fazer a seguir
- **Cursor:**
  - trocar o Privacy Mode (Legacy) para "Privacy Mode", em Settings → Privacy;
  - definir o limite mensal de uso adicional, em Overview → Edit, para os Cloud Agents não cobrarem além do plano sem aviso.
- **OpenAI e Gemini:** o Gabriel entra em platform.openai.com e aistudio.google.com no navegador do Claude Code. Eu confiro o saldo e o que a conta inclui, crio a chave (se ele quiser API) e gravo do mesmo jeito que a do Cursor:
  - env privado;
  - Fly, se o painel for usar;
  - Grok Machine, para os bots.
- **xAI:** criar a `XAI_API_KEY` só quando um bot ou o Vega for chamar o Grok por programa. Hoje a frota usa o Grok pelo app.

## 5. Para o Vega (regra de uso)
- Antes de propor algo que chama modelo por API (OpenAI, Gemini, xAI), confira se a chave existe (`printenv NOME`) e diga o custo provável.
- Para trabalho barato, prefira os **agentes de navegador**: Grok, Gemini, ChatGPT e Claude na web, pelos bots de tarefa. Eles usam a assinatura, não a API.
- Cloud Agents do Cursor gastam o plano do Cursor. Em volume, avise o Gabriel do uso semanal.
- Chave nova vai sempre pelo **Grok Machine** (`pedir_ao_bot_central`, `role = machine`) para chegar a todos os bots. No Git e nos MDs, só o nome.

## Fontes
- Anthropic, assinatura e API separadas, crédito de API do Max: support.claude.com (artigos de planos e cobrança); smartscope.blog/en/blog/claude-max-monthly-api-credits-uses-2026 [valores não verificados].
- OpenAI, API separada do ChatGPT: activepieces.com/blog/openai-api-pricing-2026-cost-per-model-compared; krater.ai/blog/chatgpt-pricing.
- Gemini, AI Studio grátis e créditos do plano: geotoolbox.ai/blog/gemini-pricing; techcabal.com/2026/06/05/google-ai-subscription-plans-explained.
- xAI, SuperGrok e API separados: radar.apideck.com/blog/how-to-get-your-grok-xai-api-key; saascrmreview.com/grok-pricing.
- Cursor: conta conferida em grok.com/dashboard e na API v1 (`docs/integracoes/cursor.md`, seção 1b).
