# 02 — Guia Completo para Agente: Conexões de APIs, MCPs, CLIs, Performance, Login e Mensagens

**Público:** Qualquer agente (Claude Code, Grok Bot, Antigravity, Cursor, etc.) que precisa operar do zero.  
**Data:** 27 de outubro de 2026

## Princípio geral

Você (agente) nunca assume que tem acesso permanente a disco ou GPU local. Você orquestra. O compute pesado vai para runtimes externos (Colab CLI, Cloud Agents, etc.). Credenciais ficam em secrets ou arquivos locais do computador do usuário/bot, nunca em artefatos versionados.

## 1. Google Colab CLI (principal ponte de compute)

### Instalação
```bash
uv tool install google-colab-cli || pip install google-colab-cli
export PATH="$HOME/.local/bin:$PATH"
colab version
```

### Autenticação (uma vez)
- OAuth2 (recomendado para agentes): `colab --auth=oauth2 sessions` → browser → código.
- ADC: `gcloud auth application-default login --scopes=openid,https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/userinfo.email,https://www.googleapis.com/auth/colaboratory`

### Comandos essenciais
| Comando | Uso |
|---------|-----|
| `colab new -s NOME --gpu T4` | Cria sessão |
| `colab sessions` | Lista |
| `colab exec -s NOME -f script.py` | Executa |
| `colab run --gpu T4 script.py` | One-shot (cria + executa + mata) |
| `colab install -s NOME pacote` | Instala |
| `colab download / upload / ls` | Arquivos |
| `colab stop -s NOME` | Libera |
| `colab usage` | Saldo de unidades |
| `colab ssh -s NOME` | SSH (pago) |

### Performance
- Sempre `colab run` para jobs curtos.
- Checkpoint a cada etapa crítica.
- Verifique `nvidia-smi` no início se pediu GPU.
- Free: ~12 GB RAM, ~100+ GB disco efêmero, T4 se disponível.

## 2. GitHub (clone, commit, push)

### Autenticação
- PAT (Personal Access Token) com scopes `repo` (e `workflow` se precisar).
- Nunca hardcode. Use `GITHUB_TOKEN` ou secret do agente.
- Clone: `git clone https://$GITHUB_TOKEN@github.com/user/repo.git`

### Fluxo seguro dentro do Colab
```bash
colab exec << 'EOF'
import os, subprocess
token = os.environ["GITHUB_TOKEN"]
subprocess.run(["git", "clone", f"https://{token}@github.com/user/repo.git", "/content/repo"])
# trabalho...
os.chdir("/content/repo")
subprocess.run(["git", "config", "user.email", "agent@local"])
subprocess.run(["git", "config", "user.name", "Agent"])
subprocess.run(["git", "add", "."])
subprocess.run(["git", "commit", "-m", "colab execution"])
subprocess.run(["git", "push"])
EOF
```

## 3. Grok / xAI (SuperGrok, Grok Bot, Build)

### Login
- Conta X / xAI. Planos atuais (The X Subscription): Plus $8, Premium $30, Super $100, Ultra $200.
- Pool semanal compartilhado (Chat + Imagine + Voice + Bot + Cursor/Build).
- Grok Bot: computador cloud persistente compartilhado entre bots da mesma conta (um por conta, múltiplas telas).

### Como o agente envia mensagem para outro agente
- Grok Bot: via UI ou ferramentas internas do computador do Bot.
- Para Task Packet formal: escreva o packet em Markdown e entregue no chat do agente alvo (Claude Code, Antigravity, etc.).

### MCP / Connectors
- Grok tem connectors nativos. Use as ferramentas de busca de serviços conectados quando disponíveis.
- Não invente endpoints. Consulte docs.x.ai.

## 4. Cursor / Cloud Agents

### Login
- Conta Cursor (agora integrada ao X Subscription).
- Cloud Agents a partir do plano Premium ($30).

### Uso
- Cloud Agents clonam o repo em VM efêmera Firecracker, executam, abrem PR.
- Custo = tokens do modelo (Grok/Composer no pool; Claude/GPT/Gemini em crédito API a partir do Premium).
- Self-hosted agents possíveis em planos pagos.

## 5. Claude Code / Anthropic

### Login
- Conta Anthropic. Pro $20, Max 5x $100, Max 20x $200.
- Limites: janela de 5 horas + limite semanal (não publicados em números absolutos).

### Terminal
- Claude Code tem terminal nativo. Instale CLIs (colab, gcloud, gh) no ambiente onde ele roda.

## 6. Antigravity (Google)

### Login
- Conta Google. Preview gratuito com cotas generosas de Gemini; modelos premium via AI Pro/Ultra.
- Superfícies: IDE, CLI, App (manager de agentes paralelos), SDK.

### Integração Colab
- Documentação oficial mostra agentes Antigravity usando Colab CLI diretamente.

## 7. Google Drive / gcloud

### Login
- Conta Google. Free: até 15 GB compartilhado (Drive + Gmail + Photos). Novas contas podem começar com 5 GB até verificar telefone.
- `gcloud auth login` ou ADC.

### Monte no Colab
```bash
colab drivemount -s NOME
```

## 8. Geração de imagem e vídeo (ChatGPT, Grok Imagine e Antigravity)
- **Qual gerador para quê:** contrato 11 do painel (`painel/contratos/11_geracao_de_midia_e_frontend.md`): Gemini para 4K e animação complexa, GPT para peça elaborada, Grok para volume simples.
- **Login:** os logins ficam no cofre do painel (`a2a acesso`): ChatGPT e Grok no navegador, Antigravity pela conta Google. Não aceita cobrança nem compra.
- **Rotina:** `C:devaprendizado_frontend	oolkitsgeracao-de-imagens
avegador.md` (pedido, download, conferência, descritor, catálogo `componentes`).
- **API:** só documentada, sem chave (navegador primeiro).
- **Kit do painel:** `agentes/geracao/README.md`.

## Regras de performance e erro-zero

1. **Nunca** rode GPU/CPU pesado no computador local do agente se o Colab estiver disponível.
2. Sempre verifique `colab usage` antes de jobs longos.
3. Use `--keep` apenas quando precisar inspecionar; caso contrário `colab run` limpa sozinho.
4. Tokens e PATs nunca vão para git.
5. Checkpoint frequente.
6. Para jobs paralelos: múltiplas sessões Colab (respeitando unidades).
7. Log tudo com `colab log -s NOME -o run.ipynb`.

## Mensagens entre agentes (padrão A2A)

Formato recomendado de Task Packet (mínimo):

```markdown
# Task Packet ID: XXX-YYYYMMDD-NN
- Project: 
- Assignee: (Claude Code / Grok Bot / Antigravity)
- Branch: 
- Do not touch: 
- Acceptance: 
- Budget hint: 

## Corpo
Instruções precisas + arquivos + comandos esperados.
```

Entregue no chat do agente alvo. Não envie contexto que já está no repositório.
