# Chaves de API por serviço: o que cada uma é, o que custa e para que serve

> Para o Gabriel e para o Vega (entra na BASE). Os valores ficam no cofre do painel (`painel.acessos`, `a2a acesso`) e nos `.env`; aqui vão os nomes.
> Estudo de 2026-10-29, conferido nas contas pelo navegador. **Regra do Gabriel: nenhuma compra de API nem de crédito. Tudo fica configurado para quando ele decidir faturar.**

## 1. A regra que vale para quase todos
**Assinatura e chave de API são duas contas diferentes:**
- a **assinatura** (Claude Max, ChatGPT Plus, Google AI Pro, SuperGrok, Cursor Super) dá uso pela interface, com teto semanal ou por hora;
- a **chave de API** dá uso por programa (o Vega, um script, um bot) e é **cobrada por requisição**, em tokens, à parte.

Há três tipos de "chave":
1. **Chave de modelo, paga por requisição:** Anthropic, OpenAI, Gemini (fora do nível gratuito) e xAI. Cada chamada custa.
2. **Chave que gasta o plano:** Cursor. Dispara agentes que consomem o uso semanal do plano e, depois, os créditos da conta.
3. **Chave de acesso (conexão), sem custo de modelo:** GitHub, Google Drive, Vercel, Fly e Supabase. Só dá permissão para ler, gravar e publicar.

## 2. Serviço por serviço (conferido nas contas)
| Serviço | Variável | Tipo | Como funciona a cobrança | Estado em 2026-10-29 |
|---|---|---|---|---|
| **Anthropic (Claude API)** | `ANTHROPIC_API_KEY` | modelo, por requisição | Console da Anthropic, por token, separado do Claude Max. O Max inclui um **crédito mensal de API**: vale para app próprio, Agent SDK e `claude -p`; não vale para o Claude Code interativo nem para o app; não acumula de um mês para o outro [valor exato não conferido no Console] | em uso pelo Vega (Fly). Gasto na tela Custos e no teto por usuário (Bruno: US$ 5/dia, US$ 20/mês) |
| **Claude Code** (assinatura) | nenhuma (`claude /login`) | assinatura | limite de 5 h e semanal do Max; não usa chave de API | rodízio de contas (`a2a contas`) |
| **Cursor (Cloud Agents)** | `CURSOR_API_KEY` | gasta o plano | Usa o **uso semanal incluído no plano Super** e depois os **créditos** (US$ 27,32 em 29/10, auto top-up). "Monthly additional usage limit" = Not set. A chave não é de modelo: dispara e controla os agentes (VM do Cursor que edita o repositório e abre PR) | chave `sintetica-painel-cloud-agents` (sem expiração) no env, no Fly e no Grok. Disparar agente exige trocar **Privacy Mode (Legacy)** para **Privacy Mode** |
| **Google Gemini API** | `GEMINI_API_KEY` | modelo, por requisição; **nível gratuito** | Google AI Studio (conta gabrielsilva@sinteticasolutions.com.br, projeto `gen-lang-client-0846948778`):<br>- **nível gratuito**, com limite por minuto e por dia e sem cobrança;<br>- no gratuito, o Google pode usar os pedidos para treinar os modelos (não mande dado sensível);<br>- **faturamento: nenhuma conta**. Com faturamento, passa a ser **pré-pago**, com limites maiores e modelos exclusivos | chave "Default Gemini API Key" validada (60 modelos: `gemini-2.5-pro`, `gemini-2.5-flash`, `gemini-2.5-flash-image`, `gemini-3-flash-preview`…) no env privado, no Fly (staged) e nos `.env` do Grok. **Pronta e grátis** |
| **OpenAI API** | `OPENAI_API_KEY` | modelo, por requisição, **pré-pago** | Plataforma da OpenAI (organização **Personal**):<br>- crédito **US$ 0,00**, sem forma de pagamento e sem "credit grants";<br>- a própria página diz "API credits are separate from ChatGPT": o ChatGPT Plus não inclui API;<br>- sem crédito, qualquer chamada de modelo falha | chave `sintetica-painel` (Default project, sem expiração) gravada no env privado, no Fly (staged) e nos `.env` do Grok; `GET /v1/models` responde (128 modelos, chamada sem custo). Chamada de modelo só funciona com crédito. Existe outra organização, "ASSISTENTE MAXIMO"; não foi aberta |
| **GPT de desktop (Codex CLI ou app ChatGPT)** | nenhuma (login com a conta do ChatGPT) | **assinatura** (ChatGPT Plus), com a cota do plano | `codex login` com a conta pessoal do ChatGPT do Gabriel (rótulo `gpt-pessoal`), na máquina do Grok; homologado em 2026-10-30 (codex-cli 0.166.0, modelo `gpt-6.1-sol`). Usa a cota do plano, separada do crédito de API. Rodar com `env -u OPENAI_API_KEY`, para não cair na chave sem crédito | agente de desktop da frota (método 7c): arquivos pequenos, transformações e scripts; imagem pelo ChatGPT na web |
| **DeepSeek (chat na web)** | nenhuma (login pelo Google no navegador) | gratuito, sem limite de uso no chat | chat.deepseek.com, logado pelo Grok Machine na conta Google pessoal do Gabriel (`deepseek-1`), na janela normal. A API do DeepSeek é outra coisa, paga por requisição, e não se usa | worker `deepseek_web`: primeiro destino de texto, pesquisa, raciocínio, revisão e código simples (método 6) |
| **xAI (Grok API)** | `XAI_API_KEY` (não criada) | modelo, por requisição | console.x.ai, por token, separado do SuperGrok (a assinatura dá o grok.com e os apps, não tokens). A mesma tela de chaves do Cursor (grok.com/dashboard) cria chave do tipo "Grok API" | há uma chave antiga "Grok App Preview"; nenhuma nova criada (a frota usa o Grok pelo app) |
| **GitHub** | `GITHUB_TOKEN` / `GITHUB_READ_TOKEN` | acesso | grátis | em uso. 2FA ligado; códigos de recuperação no Vault (`github_sintetica_recovery_codes`) |
| **Google Drive** | `GOOGLE_DRIVE_*` | acesso (OAuth) | grátis | em uso |
| **Vercel**, **Fly**, **Supabase** | `VERCEL_TOKEN`, `FLY_API_TOKEN`, `A2A_SUPABASE_*`, `PAINEL_DATABASE_URL` | acesso | plano de cada serviço (hospedagem), não por requisição de modelo | em uso |

## 3. O que fazer quando quiser ligar (decisão do Gabriel)
- **OpenAI:** adicionar crédito em Billing da organização Personal (pré-pago, valor que escolher) e definir "Usage limits" (orçamento mensal). A chave já existe.
- **Gemini:** em AI Studio → Faturamento, "Configurar faturamento", pré-pago. Até lá, o nível gratuito atende teste e uso leve.
- **Cursor:**
  - trocar o Privacy Mode (Legacy);
  - definir o limite mensal de uso adicional (Overview → Edit), para os Cloud Agents não cobrarem além do plano sem aviso.
- **xAI:** criar a `XAI_API_KEY` só quando algo for chamar o Grok por programa.

## 4. Para o Vega (regra de uso)
- Antes de propor algo que chama modelo por API, confira se a chave existe e tem saldo (OpenAI sem crédito falha). Diga o custo provável.
- **Ordem do mais barato para o mais caro:**
  1. agentes de navegador (Grok, Gemini, ChatGPT e Claude na web), pela assinatura e pelos bots de tarefa;
  2. Gemini API no nível gratuito;
  3. Cursor Cloud, que gasta o plano;
  4. as APIs pagas por requisição.
- **Nunca compre** crédito, plano ou recarga, nem ligue faturamento: é decisão do Gabriel.
- Chave nova vai pelo **Grok Machine** (`pedir_ao_bot_central`, `role = machine`) para chegar a todos os bots. No Git e nos MDs, só o nome.

## Fontes
- Contas conferidas no navegador em 2026-10-29:
  - OpenAI: Billing, Credit grants e API keys;
  - Google AI Studio: API keys, Faturamento e Limite de taxa;
  - Cursor/Grok: Overview e API keys.
- Públicas, para o que não aparece na conta: support.claude.com (planos e cobrança); docs do Cursor (Cloud Agents API, Origin); páginas de preço da OpenAI, do Gemini e da xAI.
