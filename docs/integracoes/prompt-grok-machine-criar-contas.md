# Prompt para o Grok Machine: contas dos WORKERS (cole tudo abaixo da linha)

> Para o Gabriel colar na conversa do Grok Machine (`machine_job`). Não leva senha. Esta versão (03/11/2026, 2ª) **foca só nos Workers** (chats de navegador). APIs de modelo e VMs estão no fim, marcadas **"não fazer nesta rodada"**. Fonte dos dados: `docs/integracoes/catalogo-workers-e-vms.md` (limites, cuidados) e as vagas em `painel.ai_accounts` (`pending_login`, `metadata.email_planejado`).

---

**Missão (Grok Machine):** para **todos os Workers** do painel, deixar **2 a 3 contas gratuitas** por serviço (as que já existem entram na conta), guardar o acesso de cada uma no cofre e devolver um relatório por conta. Objetivo do Gabriel (03/11/2026): trocar de conta entre esta máquina, a VPS e os navegadores dos gerentes Claude, para usar os Workers ao máximo. **Nenhuma compra: nada de cartão, plano pago ou crédito.**

**Workers vs. APIs (não misture):** Worker = chat que você usa **no navegador logado**. API de modelo = chave HTTP usada por código. **Esta rodada é só Worker.**

**O que você já tem:** perfis do Chrome ("Sintetica", "Your Chrome", "Gabriel pessoal"), `~/.grok-machine/LOGINS.md` (inclui a data de nascimento para checagem de idade), cofre `a2a acesso gravar|ler|listar`.

**E-mails (o Gabriel recebe todos os códigos na caixa `gabrielsilva@sinteticasolutions.com.br`, aberta no Gmail do navegador; os endereços da Hermes redirecionam para ela):**
| Conta | E-mail | Perfil | Como entrar |
|---|---|---|---|
| 1 | `gabrielsilva@sinteticasolutions.com.br` | "Sintetica" | "Continue with Google" quando existir |
| 2 | `silva.gab.music539@gmail.com` | "Gabriel pessoal" | "Continue with Google" quando existir |
| 3 | `gabriel@hermesia.ia.br` | "Sintetica" | **e-mail e senha** (não é conta Google); o código chega na caixa da Sintetica |
| 4 (só se faltar) | `gabriel2@hermesia.ia.br` | "Sintetica" | igual à 3 |

**Senha:** a que o Gabriel indicar no chat; se ele não indicar, uma forte e única por conta. Grave **na hora** no cofre com o tutorial (`a2a acesso gravar --rotulo <label> --servico <serviço> --conta <e-mail>`) e no vault do Grok. **Nunca** em arquivo do Git nem em mensagem de chat.

## A. Workers já homologados: conferir o login e completar as vagas
| Worker (ficha) | Contas que já existem | Vagas a criar (label → conta) |
|---|---|---|
| **DeepSeek** (`deepseek`; https://chat.deepseek.com) | `deepseek-1` (Google pessoal) | `deepseek-2`: religar a conta da **Sintetica** que está deslogada (perfil "Your Chrome", "Continue with Google"); `deepseek-3` → conta 3 em perfil próprio. A DeepSeek aceita uma sessão por perfil |
| **Gemini** (`gemini-web`; https://gemini.google.com) | `gemini-1` (Google da Sintetica) | `gemini-2` → conta 2; `gemini-3` → conta 3 (se a 3 não for conta Google, pule e avise) |
| **ChatGPT** (`chatgpt-web`; https://chatgpt.com) | `gpt-plus-1` (conta pessoal, plano) | `gpt-free-2` → conta 1; `gpt-free-3` → conta 3; **plano gratuito** |
| **Grok** (`grok-web`; https://grok.com) | `grok-2` (Sintetica, prioritária), `grok-1` (pessoal, sem créditos até 05/11) | `grok-3` → conta 3, nível gratuito; não vira conta de Grok Bot |
| **Claude** (`claude-web`; https://claude.ai) | (as `claude-max-*` são do Claude Code) | `claude-web-1` → conta 1; `claude-web-2` → conta 2; grátis (o e-mail da conta 3 já é da `claude-max-2`) |
| **Origin / Cursor** (`origin`; https://cursor.com) | `cursor-1`, `cursor-2` | `cursor-3` → conta 3, **só se o nível gratuito der o Origin**; confirme na tela e anote |

## B. Workers novos (ficha candidata): criar as contas
| Worker (ficha) | Link | Contas (label → conta) | Cuidado |
|---|---|---|---|
| **Kimi** (`kimi-web`) | https://www.kimi.com | kimi-1 → 1; kimi-2 → 2; kimi-3 → 3 | plano Free; site em chinês, use o tradutor do Chrome |
| **Qwen Chat** (`qwen-web`) | https://chat.qwen.ai | qwen-1 → 1; qwen-2 → 2; qwen-3 → 3 | |
| **Z.ai / GLM** (`glm-web`) | https://chat.z.ai | glm-1 → 1; glm-2 → 2; glm-3 → 3 | "Sign in" |
| **Dola** (Doubao internacional; `doubao-web`) | https://www.dola.com | dola-1 → 1; dola-2 → 2; dola-3 → 3 | **não** use doubao.com: bloqueia por região |
| **Mistral Le Chat** (`mistral-lechat`) | https://chat.mistral.ai | mistral-1 → 1; mistral-2 → 2 | pode aparecer verificação anti-bot; recuse uso dos dados para treino se a tela perguntar e avise o Gabriel |
| **Perplexity** (`perplexity-web`) | https://www.perplexity.ai | perplexity-1 → 1; perplexity-2 → 2 | recusar teste de plano Pro |
| **Microsoft Copilot** (`copilot-web`) | https://copilot.com | copilot-1 → 1; copilot-2 → 2 | conta Microsoft; recusar Microsoft 365 |
| **NotebookLM** ("Gemini Notebook"; `notebooklm-web`) | https://notebooklm.google.com | notebooklm-1 → 1; notebooklm-2 → 2 | só entrar com o Google; sem cadastro novo |
| **Ideogram** (`ideogram-web`) | https://ideogram.ai | ideogram-1 → 1; ideogram-2 → 2 | plano gratuito |
| **Leonardo** (`leonardo-web`) | https://leonardo.ai | leonardo-1 → 1; leonardo-2 → 2 | plano gratuito |
| **DeepWiki** (`deepwiki`) | https://deepwiki.com | **sem conta**: só confirmar que abre sem login e testar uma pergunta sobre um repositório público | |

**Meta AI** (`meta-ai-web`; `meta-1`, `meta-2`): **só se o Gabriel mandar**. Precisa conta Facebook/Instagram e a disponibilidade no Brasil não foi confirmada.

## Como executar cada conta
1. Perfil certo do Chrome, **janela normal**. Confira em `a2a acesso listar` se o e-mail já tem conta naquele serviço; se tiver, **não duplique**: só registre.
2. Abra o link e cadastre pelo e-mail da tabela. Código de confirmação: leia na caixa aberta (só o da conta que você acabou de criar) ou peça ao Gabriel.
3. **Pare e pergunte ao Gabriel** se aparecer: captcha, telefone, 2FA, pedido de cartão, oferta de plano pago, termo fora do padrão.
4. Depois do cadastro, plano **somente gratuito**; anote **o limite que a tela mostra** (cota, créditos, mensagens) com a data; grave no cofre: rótulo, serviço, e-mail, perfil do Chrome, limite visto.
5. Registre o rastro no painel (etapa `criada`, `login_email`, `perfil_chrome`, `limite_visto`) pela RPC `painel.conta_rastro_gravar`; se não tiver como chamá-la, deixe tudo no cofre e no relatório e peça ao Task Giver que o Claude Code registre. A RPC **recusa** campo com cara de senha.
6. **Teste real e pequeno** (uma pergunta no chat; para imagem, um prompt de 1 peça no método PromptLens): diga "funcionou: <o que viu>" ou "não testei". Só depois disso a ficha sobe de `candidato` a `homologado` (`a2a manual gravar --slug <slug> --status homologado`).
7. Rodízio combinado: a conta 1 fica logada **nesta máquina**; as contas 2 e 3 o Gabriel loga na VPS e nos navegadores dos gerentes. Registre `maquina_padrao`.

## O que entregar ao final
Tabela: `label | e-mail | criada? | teste real (o que viu) | limite visto | pendência com o Gabriel`; lista de serviços que pediram cartão ou foram bloqueados (ficam `fora` na ficha). Salve o resumo como memória do projeto.

## O que evitar
Janela anônima; logout de qualquer conta; cartão, plano pago ou crédito; conta GitHub ou Google da Áurea (outro cliente); duplicar conta que já existe; senha em arquivo do Git ou em mensagem; dizer que funcionou sem ter testado.

---

## NÃO FAZER NESTA RODADA (só para você saber que vem depois)
**APIs de modelo** (chave HTTP; fichas `mistral-api`, `jina-reader`, `gemini-api-gratis`, `groq-api`, `openrouter-free`, `cloudflare-workers-ai`, `nvidia-nim`, `github-models`, `cerebras-api`): vagas `jina-1,2`, `groq-1,2`, `openrouter-1,2`, `cloudflare-1,2`, `nvidia-1,2` e a conta da Mistral para a API. Links e cuidados no catálogo, seção 5.
**VMs e GPUs** (fichas `kaggle`, `lightning-ai`, `modal`, `codespaces`, `huggingface-zerogpu`): vagas `kaggle-1,2`, `lightning-1,2`, `modal-1,2`, `huggingface-1,2` e `codespaces-1` (só conferir; a `codespaces-2` é de outra pessoa real).
