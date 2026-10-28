# 05 — Limites de Armazenamento, Execução e Processamento + Custos (Pesquisa Intensiva)

**Data da pesquisa:** 27 de outubro de 2026  
**Nota:** Muitos limites oficiais são dinâmicos ou não publicados em números absolutos. Valores abaixo combinam fontes oficiais + medições consistentes de usuários. Sempre verifique no momento do uso (`colab usage`, Settings, etc.).  
**Eficiência máxima considerada:** Jobs curtos, checkpoint, `colab run` efêmero, GPU só quando necessário, quantização, branch isolada, sem reprocessamento desnecessário.

## 1. Google Colab

### Free
| Item | Valor aproximado / oficial | Notas |
|------|---------------------------|-------|
| Preço | $0 | Conta Google |
| Sessão máxima | Até 12 horas | Depende de disponibilidade e uso |
| Idle timeout | Agressivo (usuários reportam ~30–90 min sem atividade) | Não oficialmente publicado |
| GPU | Muito limitado, não garantido | Frequentemente T4 16 GB VRAM se disponível |
| RAM sistema | ~12–13 GB (standard) | |
| Disco runtime | ~100–113 GB efêmero | Some com a sessão |
| Storage persistente | Google Drive (até 15 GB free compartilhado) | |
| Background | Não confiável | Interrompe quando para interação |

### Paid
| Plano | Preço | Compute Units | Destaques |
|-------|-------|---------------|-----------|
| Pay As You Go | $9.99 / 100 unidades (ou 500 por $49.99) | Compradas (expiram 90 dias) | Sem assinatura |
| Colab Pro | $9.99/mês | 100/mês | GPUs mais rápidas, high-memory |
| Colab Pro+ | $49.99/mês | 600/mês | Prioridade premium GPUs, background até 24h |
| Google AI Plus | ~$4.99–9.99 (varia) | ~200 unidades reportadas | Inclui benefícios Colab desde set/2026 |
| Google AI Pro | ~$19.99 | Unidades + prioridade | + storage maior (5 TB reportado em alguns planos) |
| Google AI Ultra | Mais alto | Premium GPUs + background | |

**Estimativa de horas (não oficial):**  
A100 80GB consome ~6.7–7.5 unidades/hora. Com 100 unidades ≈ 13–15h A100. Com 600 ≈ 80–90h.  
T4 é bem mais barato em unidades.

**Processamento:** Excelente para fine-tune, inferência, pipelines Python/GPU. Ideal para o padrão Prompt-Lens (jobs curtos, checkpoint).

## 2. Kaggle Notebooks (alternativa gratuita forte)

| Item | Valor |
|------|-------|
| Preço | $0 |
| GPU | T4 (1x ou 2x), P100 | 2x T4 = ~32 GB VRAM total; 1h de 2x T4 conta como 1h de quota |
| Quota semanal | ~30 horas GPU (ou mais) | Reset semanal |
| Sessão | Até 12h (CPU/GPU), 9h TPU | |
| Disco | 20 GB auto-saved | |
| Idle | ~60 min reportado | |

**Melhor free estável que Colab free para GPU previsível.** Não tem CLI/agente nativo tão direto quanto Colab CLI.

## 3. Grok / SuperGrok / The X Subscription + Grok Bot

| Plano | Preço | Pool | Grok Bot |
|-------|-------|------|----------|
| Free | $0 | Limitado | Não |
| Plus | $8/mês | Base | Não |
| Premium | $30/mês | 4x Plus | Sim |
| Super | $100/mês | 15x Plus | Sim |
| Ultra | $200/mês | 50x Plus | Sim |

- **Pool semanal compartilhado** (Chat + Imagine + Voice + Bot + Cursor/Build). Reset semanal. Tamanho absoluto não publicado.
- **Atenção (2026-10-28):** o Grok Imagine é a faixa de volume da geração (contrato 11 do painel). Gerar muito no Imagine gasta o mesmo pool que o Grok Bot usa para observar e orquestrar. Lote grande: acompanhar o pool e, se ele apertar, passar o lote para outro gerador ou para outra conta do rodízio.
- Grok Bot: **um computador cloud persistente por conta** (compartilhado entre bots; cada bot tem tela). Disco limitado (usuários reportam preenchimento com vídeos/arquivos grandes; Bot avisa e pede confirmação para limpar).
- Processamento: Bom para orquestração e tarefas de computador (browser, terminal, arquivos). Não é GPU farm. Uso pesado consome o pool rápido.
- Storage do computador do Bot: não publicado oficialmente; limitado e compartilhado.

## 4. Cursor (Cloud Agents)

| Plano | Preço | Cloud Agents | Notas |
|-------|-------|--------------|-------|
| Free / Plus ($8) | — | Não | Só Grok/Composer |
| Premium ($30) | 4x | Sim | Claude/GPT/Gemini via crédito API |
| Super ($100) | 15x | Sim | |
| Ultra ($200) | 50x | Sim | |

- Cloud Agents: VM efêmera (Firecracker) por job. Custo = tokens do modelo (não cobra VM separadamente em docs recentes).
- Pool semanal para modelos próprios (Grok + Composer). Terceiros a partir do Premium.
- Processamento: Excelente para coding agentic, PRs, testes. Não é para treino de modelo grande.

## 5. Claude Code / Anthropic

| Plano | Preço | Limites |
|-------|-------|---------|
| Pro | $20/mês ($17 anual) | ≥5x Free por janela de 5h + semanal |
| Max 5x | $100/mês | 5x Pro |
| Max 20x | $200/mês | 20x Pro |

- Não publica números absolutos de tokens/mensagens.
- Claude Code compartilha o pool com o chat.
- Processamento: Excelente para coding agentic longo. Limites de sessão + semanal.

## 6. Google Antigravity

- Preview gratuito com cotas generosas de Gemini.
- Modelos premium (Argon etc.) via AI Pro/Ultra.
- Superfícies: IDE, CLI, App (agentes paralelos), SDK.
- Processamento: Local-first + agentes. Integra bem com Colab CLI.
- Custos: ligados à conta Google AI.

## 7. HostGator — faz sentido?

**Não para compute intensivo de agentes/ML.**

### Shared (Hatchling ~$3.75–4 promo, renova ~$11)
- Storage: 10 GB SSD
- CPU: máximo 25% por 90 segundos → restrição (site vira cache)
- Processos: 25 simultâneos
- Ideal: sites leves, WordPress simples. **Não** para Python contínuo, fine-tune, agentes.

### VPS (Snappy 1000 ~$2–5 promo, renova mais alto)
- 1 vCPU, 2 GB RAM, 50 GB NVMe
- Pode usar 100% do seu CPU, mas é pouco para qualquer coisa séria.
- Melhor que shared, mas ainda fraco e caro comparado a Colab Pro ou VPS especializados (Contabo, Hetzner, etc.) para o mesmo dinheiro.

**Conclusão HostGator:** Útil só se já tiver site lá e quiser rodar scripts leves de cron. Não auxilia no processamento de agentes ou ML. Melhor usar Colab/Kaggle para compute e GitHub/Drive para storage.

## 8. Google Drive (persistência)

- Free: até 15 GB compartilhado (Drive + Gmail + Photos). Novas contas podem começar com 5 GB até phone verification.
- Google One / AI plans: 100 GB, 2 TB, 5 TB etc. (preços a partir de ~$2–20/mês).
- Ideal para checkpoints de Colab.

## 9. Geração de imagem e vídeo (contrato 11 do painel, 2026-10-28)

| Faixa | Gerador | Rota usada | Limite e custo conhecidos |
|---|---|---|---|
| 4K e animação complexa | Gemini: Nano Banana Pro, Omni ou Veo | Antigravity (conta Google, sem chave) | cota do Antigravity (não publicada) |
| Peça elaborada e artística | GPT: ChatGPT Images 2.5 | navegador logado no ChatGPT | cota do plano não publicada (Plus: ~50 a cada 3 h, por relato). API (não usada): até ~US$ 0,21 por imagem em `max` a 1024×1024 |
| Peça simples em volume | Grok: Grok Imagine, imagem e vídeo | navegador logado no Grok | pool semanal do Grok (§3), dividido com o Grok Bot. API (não usada): ~US$ 0,02 por imagem e US$ 0,05 por segundo de vídeo |

Medições reais (tamanho, alfa, vídeo, cota): `C:devaprendizado_frontend	oolkitsgeracao-de-imagens
avegador.md` §6.

## Resumo de recomendação para máxima eficiência

| Necessidade | Melhor opção | Custo mínimo realista | Notas |
|-------------|--------------|-----------------------|-------|
| GPU ocasional / fine-tune curto | Colab Pro ou Google AI Plus | ~$5–10/mês | + Colab CLI |
| GPU previsível free | Kaggle | $0 | 30h/semana |
| Orquestração + computador persistente | Grok Bot (Premium+) | $30/mês | Pool compartilhado |
| Coding agentic + PR | Cursor Premium ou Claude Pro | $20–30/mês | |
| Storage | Google Drive free ou One | $0–10/mês | |
| Hosting de site | Qualquer VPS barato | — | HostGator só se já tiver |

**Cálculo honesto:** Com Colab Pro ($10) + Kaggle free + Grok Premium ($30) + Drive free você cobre a maior parte dos jobs de um fluxo Prompt-Lens / Máquina sem estourar orçamento, desde que use jobs curtos, checkpoint e não desperdice unidades/pool em conversas longas ou Imagine pesado.
