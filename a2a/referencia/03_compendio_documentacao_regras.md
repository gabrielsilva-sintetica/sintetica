# 03 — Compêndio de Documentações, Regras e Atualizações

**Data da compilação:** 27 de outubro de 2026  
**Regra:** Sempre consultar a fonte oficial. Limites mudam sem aviso.

## Documentações oficiais essenciais

### Google Colab
- FAQ oficial: https://research.google.com/colaboratory/faq.html
- CLI GitHub: https://github.com/googlecolab/google-colab-cli
- Lançamento CLI: https://developers.googleblog.com/introducing-the-google-colab-cli/
- Docs internos da CLI: pasta `docs/` no repositório acima
- AGENTS.md da CLI (guidelines para agentes)

### xAI / Grok / Grok Bot
- Docs: https://docs.x.ai
- FAQ Grok: https://docs.x.ai/grok/faq
- Grok Bot overview: https://docs.x.ai/grok-bot/overview
- Pricing X Subscription: https://x.ai/pricing (e docs.x.ai)

### Cursor
- Pricing: https://cursor.com/pricing
- Docs: https://cursor.com/docs
- Cloud Agents: documentação interna do Cursor

### Anthropic / Claude Code
- Pricing: https://claude.com/pricing
- Rate cards: https://claude.com/pricing/rate-cards
- Docs Claude Code: documentação oficial Anthropic

### Google Antigravity
- Site: https://antigravity.google
- Docs IDE: https://antigravity.google/docs/ide/overview/
- Blog de lançamento: https://deepmind.google/blog/introducing-google-antigravity/

### HostGator (se for considerar)
- Limites oficiais: https://www.hostgator.com/help/article/account-limits-summary
- CPU: https://www.hostgator.com/help/article/cpu-resource-usage
- Processos: https://www.hostgator.com/help/article/processes-limit

### Kaggle (alternativa gratuita estável)
- Docs notebooks: https://www.kaggle.com/docs/notebooks
- GPU: https://www.kaggle.com/docs/efficient-gpu-usage

## Regras para execução sem erros

1. **Colab free**: Nunca conte com GPU. Máximo 12h. Idle mata. Disco efêmero.
2. **Compute Units**: Expire em 90 dias. Quando zera, cai para free.
3. **Grok / Cursor**: Pool semanal compartilhado. Uso pesado de Imagine/Bot reduz o restante.
4. **Claude**: Limite de 5h + semanal. Não publicado em números fixos. Verifique `/usage` ou Settings.
5. **Tokens**: Nunca em artefatos. Use secrets/env.
6. **Git**: Sempre branch isolada. Packet com `do_not_touch`.
7. **HostGator shared**: 25% CPU por 90s = restrição. Não serve para compute intensivo.
8. **Checkpoint**: Sempre, em qualquer runtime efêmero.
9. **Verificação**: Rode `nvidia-smi`, `colab usage`, `df -h` no início de cada job.

## Atualizações recentes relevantes (2026)

- Jun/2026: Colab CLI lançada; OAuth2 remote copy-paste.
- Set/2026: Google AI plans passam a incluir benefícios Colab (unidades + prioridade GPU).
- Out/2026: SuperGrok legacy → The X Subscription (Plus/Premium/Super/Ultra). Pool semanal unificado.
- Set/2026: Claude weekly limits estabilizaram +25% sobre baseline pré-promoção.
- Antigravity: sucessor do Gemini CLI; modelos Gemini + Claude + open weights.

## Monitoramento

- Colab: `colab usage`
- Grok/Cursor: Settings → Usage (percentual do pool)
- Claude: Settings → Usage ou `/usage` no Claude Code
- HostGator: cPanel resource usage / email de restrição

**Nota:** Todos os números de horas/unidades são dinâmicos ou não publicados oficialmente em valores absolutos. Use as ferramentas de verificação no momento do uso.
