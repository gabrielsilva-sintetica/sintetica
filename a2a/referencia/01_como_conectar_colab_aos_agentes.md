# 01 — Como Conectar Google Colab aos Agentes (Claude Code, Grok Bot, Antigravity)

**Data da pesquisa:** 27 de outubro de 2026  
**Objetivo:** Roteamento de execuções pesadas (Python, terminal, clone GitHub + commit/push) para o runtime do Colab, preservando o processamento local dos agentes apenas para orquestração.

## Arquitetura recomendada (máxima eficiência)

Os agentes (Claude Code, Grok Bot, Antigravity) **não executam o código pesado**. Eles apenas:
1. Disparam a CLI oficial `google-colab-cli` (binário `colab`).
2. Passam scripts, repositórios GitHub e PAT.
3. Recebem logs/outputs e fazem commit de volta se necessário.

O processamento de GPU/CPU acontece no VM efêmero do Colab. O disco do runtime é volátil (~100–113 GB livres reportados em free; some quando a sessão morre). Persistência = Google Drive ou push para GitHub.

## Pré-requisitos comuns a todos os agentes

### 1. Instalar a CLI oficial do Colab (não é o `gcloud`)

```bash
# Recomendado
uv tool install google-colab-cli

# Alternativa
pip install google-colab-cli

# Garantir PATH
export PATH="$HOME/.local/bin:$PATH"
colab version
```

Pacote PyPI: `google-colab-cli`. Binário: `colab`.  
Repositório oficial: https://github.com/googlecolab/google-colab-cli

### 2. Autenticação (escolher uma)

**Opção A — OAuth2 (melhor para headless/agentes, default em muitos fluxos):**

```bash
colab --auth=oauth2 sessions
# Abre URL no browser → copia o código → cola no terminal
```

Token fica em `~/.config/colab-cli/token.json`.

**Opção B — Application Default Credentials (ADC via gcloud):**

```bash
# Instalar gcloud se ainda não tiver
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
gcloud init

gcloud auth application-default login \
  --scopes=openid,https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/userinfo.email,https://www.googleapis.com/auth/colaboratory
```

Depois use `colab --auth=adc ...`.

### 3. Verificar saldo de Compute Units

```bash
colab usage
colab pay   # abre página de assinatura se precisar
```

Free tier: GPU muito limitado e não garantido (geralmente T4 se disponível).  
Paid (Pro $9.99 / Pro+ $49.99 / Pay-as-you-go / Google AI plans): unidades mensais ou compradas.

## Fluxo padrão reutilizável (para qualquer agente)

```bash
# 1. Nova sessão (CPU por padrão; GPU se tiver unidades)
colab new -s job-$(date +%s) --gpu T4   # ou A100 se disponível no plano

# 2. Clonar repo (use PAT com escopo repo)
colab exec -s <session> << 'EOF'
import os
os.system("git clone https://<PAT>@github.com/user/repo.git /content/repo")
os.chdir("/content/repo")
# ... seu trabalho ...
EOF

# Ou one-shot (recomendado para agentes)
colab run --gpu T4 --keep script.py

# 3. Instalar deps
colab install -s <session> -r requirements.txt

# 4. Executar
colab exec -s <session> -f job.py

# 5. Download de artefatos se precisar
colab download -s <session> /content/output.zip ./local_output.zip

# 6. Commit + push (dentro do runtime, com PAT)
colab exec -s <session> << 'EOF'
import subprocess
subprocess.run(["git", "add", "."])
subprocess.run(["git", "commit", "-m", "colab-run"])
subprocess.run(["git", "push"])
EOF

# 7. Limpar
colab stop -s <session>
```

`colab run` provisiona, executa e derruba automaticamente (ideal para pipelines de agente). Use `--keep` se quiser inspecionar.

## Por agente

### Claude Code
- Claude Code tem terminal nativo. Instale a CLI no ambiente onde o Claude Code roda (ou no sandbox dele se disponível).
- Skill/prompt permanente: “Para execuções pesadas, use `colab run` ou `colab new` + `colab exec`. Nunca rode GPU local se o Colab estiver autenticado.”
- Passe o PAT via variável de ambiente ou secret do Claude.

### Grok Bot
- Grok Bot tem computador cloud persistente próprio (compartilhado entre bots da conta).
- Instale `google-colab-cli` no computador do Bot.
- O Bot pode chamar `colab` diretamente no seu terminal. Roteamento ideal: Bot orquestra, Colab executa o compute pesado.
- Como o computador do Bot é persistente, o token OAuth2 fica salvo.

### Antigravity (Google)
- Antigravity (IDE + CLI + App) é o sucessor agent-first do Gemini CLI/Code Assist.
- Tem terminal nativo e suporte a skills. Instale a Colab CLI no ambiente Antigravity.
- Google documentou integração explícita de agentes com Colab CLI (exemplos oficiais de fine-tune etc.).
- Use o mesmo fluxo `colab run` / `colab exec`.

## Regras de máxima eficiência (estilo Prompt-Lens)

- Prefira `colab run` (efêmero) para jobs isolados.
- Checkpoint frequente para Drive ou Git.
- Não deixe sessões idle (free tier mata rápido).
- GPU só quando necessário; CPU é mais barato em unidades.
- Monte Drive só se precisar de persistência maior que o disco efêmero.
- Nunca coloque tokens em artefatos commitados.

## Limitações importantes

- Free: máx ~12h por sessão, idle timeout agressivo, GPU não garantido, SSH/web UI restritos sem saldo positivo.
- Pro+: background até 24h com unidades suficientes.
- Disco do runtime some com a sessão.
- SSH/remote desktop em free geralmente bloqueados.

**Fontes principais:** GitHub googlecolab/google-colab-cli, FAQ oficial Colab, Google Developers Blog (lançamento CLI jun/2026).
