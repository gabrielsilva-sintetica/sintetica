# Prompt para o Grok Machine: criar as contas das vagas (cole tudo abaixo da linha)

> Para o Gabriel colar na conversa do Grok Machine (`machine_job`). Não leva nenhuma senha. Fonte dos dados: `docs/integracoes/catalogo-workers-e-vms.md` (limites, links, cuidados) e as vagas em `painel.ai_accounts` (estado `pending_login`, `metadata.email_planejado`). Gerado em 03/11/2026.

---

**Missão (Grok Machine):** criar, nesta máquina, as contas gratuitas das vagas listadas abaixo, guardar o acesso de cada uma no cofre do painel e devolver um relatório por conta. Ordem do Gabriel de 03/11/2026: ter 2 a 3 contas em cada Worker e 2 em cada VM extra, para trocar de conta entre a máquina do Grok, a VPS e os navegadores dos gerentes. **Nenhuma compra: nada de cartão, plano pago ou crédito.**

**Contexto que você já tem:** perfis do Chrome ("Sintetica", "Your Chrome", "Gabriel pessoal") e a lista de logins em `~/.grok-machine/LOGINS.md` (cópia de `agentes/grokbot/frota/06_LOGINS_DA_MAQUINA.md`); cofre `a2a acesso gravar|ler|listar`; data de nascimento para checagem de idade: a do `LOGINS.md`.

**E-mails (o Gabriel recebe todos os códigos na caixa `gabrielsilva@sinteticasolutions.com.br`, que ele deixa aberta no Gmail do navegador):**
| Conta | E-mail | Perfil do Chrome | Como entrar |
|---|---|---|---|
| 1 | `gabrielsilva@sinteticasolutions.com.br` | "Sintetica" | "Continue with Google" quando existir |
| 2 | `silva.gab.music539@gmail.com` | "Gabriel pessoal" | "Continue with Google" quando existir |
| 3 | `gabriel@hermesia.ia.br` | "Sintetica" | **cadastro por e-mail e senha** (não é conta Google); o código chega na caixa da Sintetica |
| 4 (só se faltar) | `gabriel2@hermesia.ia.br` | "Sintetica" | igual à 3 |

**Senha:** use a que o Gabriel indicar no chat; se ele não indicar, gere uma forte e única por conta. Grave **na hora** no cofre com o tutorial (`a2a acesso gravar --rotulo <label> --servico <serviço> --conta <e-mail> ...`) e no vault do Grok. **Nunca** em arquivo do Git nem em mensagem de chat.

## Lista (rótulo = label da vaga = rótulo do cofre)
**Workers de chat novos**
| Serviço | Link | Contas (label → e-mail) |
|---|---|---|
| Kimi | https://www.kimi.com | kimi-1 → conta 1; kimi-2 → conta 2; kimi-3 → conta 3 |
| Qwen Chat | https://chat.qwen.ai | qwen-1, qwen-2, qwen-3 (1, 2, 3) |
| Z.ai (GLM) | https://chat.z.ai | glm-1, glm-2, glm-3 (1, 2, 3) |
| Dola (Doubao internacional; doubao.com bloqueia por região) | https://www.dola.com | dola-1, dola-2, dola-3 (1, 2, 3) |
| Mistral (Le Chat e console, mesma conta) | https://chat.mistral.ai e https://console.mistral.ai (plano Experiment) | mistral-1 (1), mistral-2 (2) |
| Perplexity | https://www.perplexity.ai | perplexity-1 (1), perplexity-2 (2) |
| Microsoft Copilot (conta Microsoft) | https://copilot.com | copilot-1 (1), copilot-2 (2) |
| NotebookLM ("Gemini Notebook"; só entrar com o Google, sem cadastro novo) | https://notebooklm.google.com | notebooklm-1 (1), notebooklm-2 (2) |
| Jina (chave grátis) | https://jina.ai | jina-1 (1), jina-2 (2) |

**APIs gratuitas (criar conta e a chave; a chave vai para o cofre)**
| Serviço | Link | Contas |
|---|---|---|
| Groq | https://console.groq.com | groq-1 (1), groq-2 (2) |
| OpenRouter | https://openrouter.ai | openrouter-1 (1), openrouter-2 (2) |
| Cloudflare (Workers AI, token de API) | https://dash.cloudflare.com/sign-up | cloudflare-1 (1), cloudflare-2 (2) |
| NVIDIA (chave `nvapi`) | https://build.nvidia.com | nvidia-1 (1), nvidia-2 (2) |

**VMs e GPUs gratuitas**
| Serviço | Link | Contas |
|---|---|---|
| Kaggle (telefone para ligar GPU: peça ao Gabriel) | https://www.kaggle.com/account/login | kaggle-1 (1), kaggle-2 (2) |
| Lightning AI | https://lightning.ai | lightning-1 (1), lightning-2 (2) |
| Modal | https://modal.com | modal-1 (1), modal-2 (2) |
| Hugging Face | https://huggingface.co/join | huggingface-1 (1), huggingface-2 (2) |
| GitHub Codespaces | https://github.com/codespaces | codespaces-1: só **conferir** que a conta `gabrielsilva-sintetica` abre o Codespaces e anotar as horas restantes (github.com/settings/billing). **Não criar a codespaces-2**: o GitHub permite uma conta grátis por pessoa; é de outra pessoa real, decisão do Gabriel |

**Workers que já existem (completar as vagas)**
| Serviço | Vagas |
|---|---|
| DeepSeek (https://chat.deepseek.com) | deepseek-2: religar a conta da **Sintetica** que está deslogada (perfil "Your Chrome", "Continue with Google"); deepseek-3 → conta 3 em perfil próprio |
| Gemini (https://gemini.google.com) | gemini-2 → conta 2; gemini-3 → conta 3 (se a 3 não for Google, pule e avise) |
| ChatGPT grátis (https://chatgpt.com) | gpt-free-2 → conta 1; gpt-free-3 → conta 3 |
| Grok (https://grok.com, nível gratuito) | grok-3 → conta 3; não vira conta de Grok Bot |
| Claude web (https://claude.ai, grátis) | claude-web-1 → conta 1; claude-web-2 → conta 2 (o e-mail da conta 3 já é da `claude-max-2`) |
| Cursor/Origin (https://cursor.com) | cursor-3 → conta 3, **só se o nível gratuito der Origin**; confirme na tela e anote |

**Fora desta rodada:** Meta AI (precisa conta Facebook/Instagram e não há confirmação de disponibilidade no Brasil: só se o Gabriel mandar) e Cerebras (parece pedir cartão).

## Como executar cada conta
1. Perfil certo do Chrome, **janela normal**; confira em `a2a acesso listar` se o e-mail já tem conta naquele serviço; se tiver, **não duplique**: só registre e siga.
2. Abra o link, cadastre pelo e-mail da tabela. Código de confirmação: peça ao Gabriel ou leia na caixa aberta, só o código da própria conta que você acabou de criar.
3. **Pare e pergunte ao Gabriel** se aparecer: captcha, telefone, 2FA, pedido de cartão, oferta de plano pago, termo fora do padrão (ex.: Mistral pedir uso dos dados para treino).
4. Depois do cadastro, escolha **somente o plano gratuito**, anote **o limite que a tela mostra** (cota, créditos, tokens) com a data, e grave no cofre: rótulo, serviço, e-mail, perfil do Chrome, onde está a chave (APIs) e o limite visto.
5. Registre o rastro da conta no painel (etapa `criada`, `login_email`, `perfil_chrome`, `limite_visto`). A RPC é `painel.conta_rastro_gravar`; se você não tiver como chamá-la, deixe tudo no cofre e no relatório e avise o Task Giver para pedir o registro ao Claude Code. Ela **recusa** qualquer campo com cara de senha.
6. Faça **um teste real e pequeno** (uma pergunta no chat, ou uma chamada simples de API) e anote o que observou. Se funcionou, diga "funcionou: <o que viu>"; se não rodou, diga "não testei". Só então a ficha do serviço (`a2a manual gravar --slug <slug> --status homologado`) pode subir de candidato a homologado.
7. Rodízio (já combinado): conta 1 fica logada nesta máquina; as contas 2 e 3 serão logadas na VPS e nos navegadores dos gerentes pelo Gabriel.

## O que entregar ao final
Uma tabela: `label | e-mail | criada? | teste real (o que viu) | limite visto | pendência com o Gabriel`, mais a lista de serviços que pediram cartão ou foram bloqueados (esses ficam como `fora` na ficha). Salve o resumo da sessão como memória do projeto.

## O que evitar
Janela anônima; sair (logout) de qualquer conta; cartão, plano pago ou crédito; usar a conta GitHub ou Google da Áurea (é de outro cliente); duplicar conta que já existe; senha em arquivo do Git ou em mensagem; afirmar que funcionou sem ter testado.
