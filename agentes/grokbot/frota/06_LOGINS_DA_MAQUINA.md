# Logins da máquina do Grok (lista do Grok Machine)

> O Grok Machine copia esta lista para `~/.grok-machine/LOGINS.md` e para a coleção `logins-do-grok` do Supabase, e confere tudo no começo de cada dia. **Login, senha e 2FA de cada linha ficam no cofre do painel (`a2a acesso gravar` / `a2a acesso ler`) e no vault do Grok Bot.** Login que caiu e exige o Gabriel (2FA, senha, consentimento) vira aviso na hora.

> **Regra do Gabriel: NUNCA fazer login em janela anônima (incógnito).** Todo login no navegador é feito na janela normal do Chrome e fica salvo; várias contas Google convivem juntas por "Adicionar conta" (https://accounts.google.com/AddSession). Nunca sair (logout) de nenhuma conta: a automação depende de todos os acessos ficarem online. **Nem logout para trocar de conta: use outro perfil normal do Chrome** (ou "Adicionar conta" do Google). A rotina automática do ciclo A2A obedece a isso e não mexe em abas de um login que a conversa principal do Grok Machine esteja fazendo.

> **Perfis do Chrome (normais, nunca anônimos):** "Your Chrome" (original: contas Google da Sintetica e demais) e "Gabriel pessoal" (segundo perfil, para a DeepSeek pessoal; a DeepSeek aceita uma sessão por perfil do navegador). Data de nascimento para checagem de idade em sites de IA: **maio de 2000** (só mês e ano).

| Serviço | Conta (rótulo) | Conferir | Religar / trocar |
|---|---|---|---|
| GitHub (terminal) | `gabrielsilva-sintetica` (principal) e `gabrielsilva-aureacustodia` | `gh auth status` | `gh auth login`; `gh auth switch -u <conta>`; token em `GITHUB_TOKEN` |
| GitHub (navegador) | as mesmas | abrir github.com logado | login pelo navegador (2FA é do Gabriel; códigos de recuperação no Vault do Supabase) |
| Supabase (painel) | projeto `sintetica-painel` | `a2a projeto listar` | `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY` em `~/.a2a/env` |
| Supabase CLI | conta da Sintetica | `npx -y supabase@2.121.0 projects list` | `supabase login` |
| Vercel | time `sintetica-solutions` | `npx vercel whoami --token "$VERCEL_TOKEN"` | `VERCEL_TOKEN` |
| Fly | organização `personal` (app `sintetica-painel`) | `flyctl auth whoami` | `FLY_API_TOKEN` |
| Google (Drive, Colab, Gemini, Antigravity) | conta da Sintetica | Drive: troca do `GOOGLE_DRIVE_REFRESH_TOKEN`; `colab sessions` no WSL; abrir gemini.google.com | login no navegador; `gcloud auth login` |
| Claude Code | contas do rodízio (`a2a contas`, provider `claude`) | `claude /status` numa sessão | `claude /login` com a conta da vez; estado com `a2a conta estado` |
| Claude (navegador) | conta da Sintetica | abrir claude.ai logado | login no navegador |
| Antigravity | conta Google da Sintetica | `agy --version` e abrir o app | login no app |
| Cursor (app e CLI), **prioritária** | `cursor-2`: conta do Grok da Sintetica, `gabrielsilva@sinteticasolutions.com.br` (desde 31/10/2026) | abrir o Cursor logado nessa conta | login no app com o e-mail da Sintetica; chave de API própria ainda não criada |
| Cursor (app, CLI e Cloud Agents), reserva | `cursor-1`: conta Gabriel Silva (plano Super, painel em grok.com/dashboard) | `curl -s -H "Authorization: Bearer $CURSOR_API_KEY" https://api.cursor.com/v1/me` | `CURSOR_API_KEY` (chave `sintetica-painel-cloud-agents`, sem expiração); app: login no Cursor |
| xAI / Grok (navegador e Grok Bot), **prioritária** | `grok-2`: Grok da Sintetica Solutions, `gabrielsilva@sinteticasolutions.com.br`, 4x de uso (desde 31/10/2026). Todo chat com Grok como worker usa esta primeiro | abrir grok.com logado no perfil "Your Chrome" | login no navegador com o e-mail da Sintetica (mesmo login do `google-sintetica`, vault 2126264) |
| xAI / Grok (navegador e API), reserva | `grok-1`: conta Gabriel Silva (SuperGrok) | abrir grok.com logado; API: `XAI_API_KEY` quando existir | login no navegador |
| DeepSeek (navegador, principal) | `deepseek-pessoal` / conta `deepseek-1`: Google pessoal do Gabriel `silva.gab.music539@gmail.com` (gratuito e sem limite) | abrir chat.deepseek.com no perfil do Chrome "Gabriel pessoal" | "Continue with Google" no perfil "Gabriel pessoal"; manter sempre logado |
| DeepSeek (navegador, reserva) | DeepSeek da Sintetica: Google `gabrielsilva@sinteticasolutions.com.br` (registro `deepseek-sintetica-reserva`) | abrir chat.deepseek.com no perfil "Your Chrome" | "Continue with Google" no perfil "Your Chrome"; manter sempre logado também |
| ChatGPT (navegador) | `gpt-pessoal` (conta pessoal do ChatGPT do Gabriel; linha `gpt-plus-1` em `a2a contas`; não é a conta da Sintetica) | abrir chatgpt.com logado | login no navegador, na janela normal |
| GPT de desktop: Codex CLI | `gpt-pessoal` (conta pessoal do ChatGPT do Gabriel, linha `gpt-plus-1`; plano, não API) | `codex login status` mostra "Logged in using ChatGPT" | `codex login` pelo navegador da máquina, na janela normal (o login por código de dispositivo está desligado nessa conta); rode sempre com `env -u OPENAI_API_KEY` |
| Gemini (navegador) | conta Google da Sintetica | abrir gemini.google.com logado | login no navegador |
| Anthropic API (Vega) | organização da Sintetica | `curl https://api.anthropic.com/v1/models -H "x-api-key: $ANTHROPIC_API_KEY" -H "anthropic-version: 2023-06-01"` | `ANTHROPIC_API_KEY` |
| Painel A2A | usuário `gabriel` | abrir https://sintetica-painel-olive.vercel.app | `PAINEL_LOGIN_USER`, `PAINEL_LOGIN_SENHA` |

Serviço novo: quem pede (o Vega ou o Gabriel) manda ao Grok Machine com `machine_job`, e ele acrescenta a linha aqui (pelo VEGA Retro, que muda o repositório) e na coleção.

## Mapa de logins do Gabriel (fonte da verdade, 2026-10-30)

> Rótulos, e-mails, ids do vault do Grok Bot, perfis do Chrome e nomes de variável; a senha, o token e a chave de cada um ficam no cofre do painel (`a2a acesso`). Também gravado em `~/.grok-machine/LOGINS.md`, `~/.grok-machine/AUTENTICACOES.md`, no bloco `# MAPA DE LOGINS` de cada `~/.sintetica/grok-bots/.env.*` e na coleção `logins-do-grok` (chaves `mapa-de-logins` e `claude-max-2`).

| Rótulo | Conta | Vault (id) | Perfil do Chrome | Usado para | Login | Variáveis (só nomes) |
|---|---|---|---|---|---|---|
| Google pessoal | `silva.gab.music539@gmail.com` | login 2015277 | "Gabriel pessoal" | DeepSeek (conta principal) e GPT/ChatGPT/Codex (conta principal) | "Continue with Google" no perfil "Gabriel pessoal"; nascimento p/ checagem de idade: maio de 2000 | `LOGIN_GOOGLE_PESSOAL_VAULT_ID` |
| Google Sintetica | `gabrielsilva@sinteticasolutions.com.br` | login 2126264 | "Sintetica" (Grok/Cursor) e "Your Chrome" | Grok `grok-2` e Cursor `cursor-2` (prioritárias desde 31/10/2026, 4x de uso), Vercel (time `gabrielsilva-1446`), Supabase, Fly, GitHub principal `gabrielsilva-sintetica` (o GitHub principal é SEMPRE este); DeepSeek reserva (hoje deslogada, religar depois) | "Continue with Google"/GitHub | `LOGIN_GOOGLE_SINTETICA_VAULT_ID`, `VERCEL_TOKEN`, `FLY_API_TOKEN`, `SUPABASE_ACCESS_TOKEN`, `GITHUB_TOKEN` |
| Google Áurea | `gabriel.silva@aureacustodia.com.br` | login 2126357 | "Áurea" | Vercel da Áurea (login em andamento); depois Fly, Supabase e GitHub `gabrielsilva-aureacustodia` | "Continue with Google" no perfil "Áurea" | `LOGIN_GOOGLE_AUREA_VAULT_ID`, `VERCEL_TOKEN_AUREA`, `VERCEL_ORG_ID_AUREA` (em `~/.sintetica/grok-bots/.env.aurea-custodia-polimento-front`) |
| Claude Max 1 (`claude-max-1`) | config existente | — | — | Claude Code, em muitas sessões em paralelo | config atual em `~/.claude` | — |
| Claude Max 4 (`claude-max-4`) | `fervaletrader@gmail.com` (conta pessoal do Fernando, sócio) | — | — | Claude Code, quarta opção de rodízio dos gerentes (plano MAX; a API dele é outra coisa) | senha gravada no cofre (Vault) em 01/11/2026; quando o Fernando pedir "minha conta" de Claude Code, é esta | `LOGIN_CLAUDE_MAX_4_EMAIL`, `CLAUDE_MAX_4_CONFIG_DIR` (`CLAUDE_CONFIG_DIR=$HOME/.claude-max-4`) |
| Claude Max 2 (`claude-max-2`) | `gabriel@hermesia.ia.br` | contato 2145112 | — | Claude Code, em muitas sessões em paralelo (não é necessário no job de polimento da Áurea) | sem senha: link mágico; o e-mail é redirecionado para a caixa do Gmail da Sintetica | `LOGIN_CLAUDE_MAX_2_EMAIL`, `LOGIN_CLAUDE_MAX_2_VAULT_ID`, `CLAUDE_MAX_2_CONFIG_DIR` (`CLAUDE_CONFIG_DIR=$HOME/.claude-max-2`) |

**Webhook do A2A (acordar o grok-machine):** o segredo fica só em `~/.sintetica/grok-bots/webhooks/grok-machine.env` (chmod 600), usado por `a2a ouvinte configurar --bot grok-machine`. Os outros bots (`painel-a2a-testes-frota`, `aurea-custodia-balcao-correios`, `aurea-custodia-polimento-front`, `grok-vega-chat`) já têm gatilho de webhook; falta o Gabriel passar a URL e a chave de cada um.

**Regras do Gabriel:**
- Nunca janela anônima.
- Nunca logout de nenhuma conta, nem para trocar: use outro perfil do Chrome ou "Adicionar conta" do Google.
- NUNCA apagar senhas nem entradas do vault.
- Senha que o Gabriel passar vai para o cofre do painel (`a2a acesso gravar`, com o tutorial) e para o vault do Grok.

### 2026-10-31 16:43 BRT: grok-2 e cursor-2 conferidos (estado ok)
- Perfil novo do Chrome 'Sintetica': Google gabrielsilva@sinteticasolutions.com.br (vault 2126264, sem 2FA).
- grok.com (grok-2): plano Premium (painel dizia 4x de uso; só observado), uso semanal 0%, reset 7/nov, créditos $0.00, hash 48397530b862e94cdcf88c15.
- cursor.com (cursor-2): Google Sintetica, barra 'Gabriel Silva – Premium'; /dashboard redireciona para grok.com/dashboard da mesma conta.
- Perfil 'Your Chrome' segue com grok-1 (silva.gab.music539@gmail.com, plano Super, 85%, reset 5/nov, $59.32, hash cb5bcdefc5f17fc9e46b4c0c), intocado. Ninguém foi deslogado. grok-2/cursor-2 prioritárias; grok-1/cursor-1 reservas.

## Cofre do painel: fonte única de logins (2026-10-30, CLI a2a 1.8.0)

> A partir de 30/10/2026 a **fonte única de logins** da frota é o **cofre do painel A2A**. As tabelas acima continuam como histórico e referência (nada foi apagado), mas antes de pedir login, senha ou 2FA ao Gabriel, todo bot lê o cofre primeiro.

- Listar: `a2a acesso listar`
- Ler: `a2a acesso ler --rotulo <rótulo>` ou `a2a acesso ler --servico <serviço>` (a senha vem mascarada; `--revelar` só no momento de usar). `a2a acesso listar` nunca mostra senha: só rótulo, serviço, conta, url e datas
- Gravar acesso novo (na hora em que receber, com o tutorial de uso): `a2a acesso gravar`

Rótulos já gravados no cofre: `google-pessoal`, `google-sintetica`, `google-aurea`, `github-sintetica`, `github-aurea`, `deepseek-1`, `deepseek-sintetica-reserva`, `gpt-pessoal`, `claude-max-1`, `claude-max-2`, `claude-max-4`, `grok-2`, `cursor-2`, `supabase`, `vercel`, `vercel-aurea`, `fly`, `cursor-1`, `gcloud`, `painel-a2a`.

**Cofre:** por ordem do Gabriel (30/10), o Grok Machine grava todas as senhas no cofre do painel, sem pedir confirmação. O que estiver só no vault do Grok e não puder ser lido fica com rótulo, login e id do vault (`--vault-grok`).
