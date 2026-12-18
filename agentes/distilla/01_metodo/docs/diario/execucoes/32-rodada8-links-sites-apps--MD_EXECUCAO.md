# MD de execução — `32-rodada8-links-sites-apps`

```
Projeto:     aprendizado_frontend (super-repositório de conhecimento de front-end/UX)
Branch:      rodada-07 (ativa no checkout compartilhado; esta sessão não roda git que mude estado)
Assignee:    Claude Code — sessão 5A (doc 25), continuada a pedido do humano como rodada 8 (doc 32)
Packet:      pedido do humano, nas palavras dele (2026-10-24): "faça uma rodada de mais 30 links, sites e apps e guarde
             tudo de útil no nosso repositório de frontend; monte MDs do que for útil e construa toolkits do que for útil";
             "estude o modelo de treinamento que temos usado no Prompt-Lens, que usa máquina virtual do Colab + scripts
             inteligentes para terceirizar a computação [...] para diminuir ao máximo o uso de computação local";
             ver o notebook Get_started_managed_agents do Gemini cookbook; "veja como você pode usar do Google Banana
             que é embutido no Antigravity [...] para gerar vetores, imagens, componentes".
Ref_commit:  11d93d6 (rodada-07 no início)
Aberta em:   2026-10-24
Atualizada em: 2026-10-24
Estado da branch: concluída (2026-10-24); nada commitado (o commit é do orquestrador)
```

## Aceite

- [x] `32_rodada8_links_sites_apps.md`: 10 links + 10 sites + 10 apps (30), tema "imagem, ilustração, ícone e vetor na web, e geração de assets", sem repetir a base.
- [x] Computação pesada na VM do Colab (sessão própria `fe-r08-32`): capturas, auditoria de página e conferência de links rodam lá; local só lê, escreve e orquestra.
- [x] Toolkit novo e reutilizável `04_recursos/toolkits/pesquisa-na-vm/` (README + scripts), testado de ponta a ponta na VM.
- [x] Estudo do modelo Prompt-Lens (VM + scripts) e do notebook de managed agents registrado no doc, com o que serve a este repositório.
- [x] Para cada item, como o Nano Banana (no Antigravity ou pela API) entra, citando os kits já existentes (`04_recursos/toolkits/geracao-de-imagens/`, `04_recursos/toolkits/nano-banana-antigravity/`) sem duplicá-los.
- [x] Capturas no Drive com link; transcrição, código de terceiro e segredo em lugar nenhum.
- [x] Nenhum arquivo de outra sessão editado; sem commit; sem subagentes; scratchpad limpo; VM desligada no fim.

## Ler (e só isto)

- Memória `computacao-pesada-na-vm-colab.md`; `C:\dev\VELUNA-wt-main\tools\colab\README.md` e `VM_COMO_USAR_NO_METODO.md`; `C:\dev\Sintetica\contexto\projetos\veluna-prompt-lens.md`.
- Notebook `google-gemini/cookbook/quickstarts/Get_started_managed_agents.ipynb` (raw do GitHub).
- Kits irmãos (só leitura): `04_recursos/toolkits/estudo-de-videos/`, `04_recursos/toolkits/geracao-de-imagens/`, `04_recursos/toolkits/nano-banana-antigravity/`; nota da sessão 7B na pasta compartilhada.

## Touch

- `32_rodada8_links_sites_apps.md` (novo), este MD (novo), `04_recursos/toolkits/pesquisa-na-vm/` (novo).

## Do not touch

- Arquivos gerais, docs existentes, kits de outras sessões, `C:\dev\VELUNA*` e `C:\dev\K2CON` (só leitura). Sessões Colab de outras frentes.

## Tópicos

### T1 — Processo do Prompt-Lens e escolha da rodada
Estado: feito
Log:
- 2026-10-24 — Lidos o README e o VM_COMO_USAR do `tools/colab` do monorepo Veluna (Prompt-Lens): Colab CLI 0.7.4 no WSL, chamada por arquivo `.sh`, sessão nomeada por frente, `--timeout 170`, trabalho longo destacado, agente que não espera a VM, "o que só existe na VM se perde".
- 2026-10-24 — Numeração: rodada 6 já mesclada (27/28); rodada 7 em andamento (29/30); o doc 31 (vídeos da rodada 8) é de outra sessão → esta rodada é o **doc 32**. Nota deixada na pasta compartilhada.
- 2026-10-24 — Colab: conta oauth2 ativa, saldo 268,69 UC, sessões de outras frentes no ar (`fe-r07c`, `v31b`), intocadas. Sessão desta frente: `fe-r08-32`.
- 2026-10-24 — Orquestrador perguntou (mensagem entre sessões) tarefa, arquivos e itens; respondido. Ele numera as frentes dele como 33 e 34 (bibliotecas de componentes, apostilas de design gráfico, sites da rodada 7): nada em comum com esta lista.

### T2 — Notebook de managed agents
Estado: feito
Log:
- 2026-10-24 — Lido do raw do GitHub (`Get_started_managed_agents.ipynb`): `agent="antigravity-preview-05-2026"`, `environment="remote"`, ferramentas embutidas, `sources` (inline ≤ 75 KB, gcs, repository), agentes nomeados (`agent.yaml`, `AGENTS.md`, `skills/`, `workspace/`), fork de ambiente, streaming, rede com allowlist e injeção de chave, snapshot `.tar`. Sem `GEMINI_API_KEY` nesta máquina: não executado. Tarefa pronta em `04_recursos/toolkits/pesquisa-na-vm/agente/tarefa-pesquisa.md`.

### T3 — Toolkit `pesquisa-na-vm` e passada na VM
Estado: feito
Log:
- 2026-10-24 — `vm.sh` (abre, paginas, links, estado, traz, para), `vm_paginas.py` (Chromium 1440/375, captura, `AUDITORIA_JS`), `vm_links.py` (status, `Last-Modified`, `llms.txt`, `robots.txt`). `PREP_OK` em ≈ 3 min (playwright 1.63.0, Chromium headless 153). Primeira passada relançada para incluir texto, ações e landmarks na auditoria (pkill + limpar saídas + disparar).
- 2026-10-24 — Resultado: 40 cargas (20 alvos × 2), 39 capturas (Spline 375: timeout de 30 s), 10 links, texto de 12 páginas, aperto de mão do Recraft MCP (9 ferramentas) e teste do auditor de SVG com 6 ícones do Iconify — tudo na VM. **7 de 20 alvos deram 403 no IP do Colab** (Calm, LEGO, Itaú, Vivo, Firefly, Ideogram, Freepik/Magnific) → 11 leituras curtas no navegador embutido com o mesmo script; Calm a 375 negado também no navegador.
- 2026-10-24 — Armadilha nova: no Git Bash, `wsl -e bash -l /mnt/c/...` vira `C:/Program Files/Git/mnt/c/...` → usar `MSYS_NO_PATHCONV=1` (registrado no README do kit).

### T4 — Toolkit `sistema-de-ilustracao`
Estado: feito
Log:
- 2026-10-24 — `auditar_svg.py` (CSP, a11y, conjunto) + 4 prompts (folha de mascote, série de spots, família de ícones em SVG, objeto 3D), herdando do Prompt-Lens a ficha de elenco (gabarito de 5 painéis, invariante enumerado) e a cor de assinatura. Teste local (SVG limpo × SVG com 5 defeitos) e na VM (Lucide coerente × Lucide + Tabler + Material Symbols); o teste real criou a regra "estilos misturados".

### T5 — Doc 32
Estado: feito
Log:
- 2026-10-24 — `32_rodada8_links_sites_apps.md`: §0 em 4 tabelas, fichas, padrões com contagem (conferidas contra os JSON e corrigidas), §5 terceirização e Nano Banana por item, erratas (Freepik → Magnific; Iconify com `llms.txt` e robôs de IA bloqueados), fontes, aplicações (a)–(e).

## Uploads no Drive (`capturas/`, pasta `1IRifEgvY5mk6G0C7G0icibzk2pLi17iG`) — 2026-10-24

| Arquivo | Link |
|---|---|
| r08-mailchimp-desktop-2026-10-24.png | https://drive.google.com/file/d/1DzvbRjwtj1vagzpgcesyWdfJYbPC-h_8/view |
| r08-mailchimp-375-2026-10-24.png | https://drive.google.com/file/d/1WTHQqIcDFk-oUmbPKOBlEmrEL3xnuWGj/view |
| r08-duolingo-desktop-2026-10-24.png | https://drive.google.com/file/d/1-QNwoPdPCmXn6_cCkZ_cv5voLs0W8Yle/view |
| r08-duolingo-375-2026-10-24.png | https://drive.google.com/file/d/1oBC9rHjqydmqD0VEXX0ejjR0Fq7lV0ZK/view |
| r08-headspace-desktop-2026-10-24.png | https://drive.google.com/file/d/12Mcpz6BVCN3N9fMmKksvIf7ly01pWXgQ/view |
| r08-headspace-375-2026-10-24.png | https://drive.google.com/file/d/13ZtsRZlUdzCrdzZLr0bd4bbvnkW6ffMy/view |
| r08-monzo-desktop-2026-10-24.png | https://drive.google.com/file/d/1UwY5SW09RnmUhCQNGGTVhDSTeoI1fZh7/view |
| r08-monzo-375-2026-10-24.png | https://drive.google.com/file/d/1zMn1WzoX3whKSuQZGhhZ4EwW1Hi-wO21/view |
| r08-wise-desktop-2026-10-24.png | https://drive.google.com/file/d/1FirsRG_Na8F4o7A0jqcM7UzT3WN4B58Y/view |
| r08-wise-375-2026-10-24.png | https://drive.google.com/file/d/14iEGT5Ep7ROUU9RoTRzI8U_-AYiG5uCE/view |
| r08-cocacola-desktop-2026-10-24.png | https://drive.google.com/file/d/1Fe5rjLQKGkD_yjHsG_7--gC2fD6vzs8l/view |
| r08-cocacola-375-2026-10-24.png | https://drive.google.com/file/d/1yjmBggDXc_6geIrztOuOf2tIjGT5xDe8/view |
| r08-app-ai-studio-desktop-2026-10-24.png | https://drive.google.com/file/d/1ihpvZcwQa3n3198EbpC67YjmMGVa8Vdy/view |
| r08-app-ai-studio-375-2026-10-24.png | https://drive.google.com/file/d/1ltYm79DmsCQr1lNY5EwMAQAWsukShUlw/view |
| r08-app-recraft-desktop-2026-10-24.png | https://drive.google.com/file/d/11ritybwbB4tHiT6rikqkOhB-zvgeztlV/view |
| r08-app-recraft-375-2026-10-24.png | https://drive.google.com/file/d/1drOTsCx7bWY29VMN68PqHKDEzOHDlyzP/view |
| r08-app-midjourney-desktop-2026-10-24.png | https://drive.google.com/file/d/1MfQ9D0s7pgL_uh2ip80wt2wBT_vo0cnK/view |
| r08-app-midjourney-375-2026-10-24.png | https://drive.google.com/file/d/14rw3Ndia_jYeVTQH9q7rt_x1-u18so_v/view |
| r08-app-krea-desktop-2026-10-24.png | https://drive.google.com/file/d/14yPvobXL8zxk-hmGZberBtPzM82aTn92/view |
| r08-app-krea-375-2026-10-24.png | https://drive.google.com/file/d/1B2ZRvGJVnOb-eX_il4XE7mBvozGiv07v/view |
| r08-app-kittl-desktop-2026-10-24.png | https://drive.google.com/file/d/10QlDbjzVnq3xhqniCh3N0O7tr8fHTtnM/view |
| r08-app-kittl-375-2026-10-24.png | https://drive.google.com/file/d/1Ckgfvcl8N9HuDIBCOHTUifgWTNmd8LQ0/view |
| r08-app-spline-desktop-2026-10-24.png | https://drive.google.com/file/d/1lCmYfBPV2d9bp0ome_cj4xxv3l0Seyfk/view |
| r08-app-vectorizer-desktop-2026-10-24.png | https://drive.google.com/file/d/1Xadh8_yVSKKElx7jIpJmWjcCYhge9dRm/view |
| r08-app-vectorizer-375-2026-10-24.png | https://drive.google.com/file/d/1G0P1_YTkNHN9Gb8ZSo8M4BhaIwUb8eoW/view |

Total: 25 PNGs (≈ 11 MB), geradas na VM. Não subidas: as 14 capturas de bloqueio (Calm, LEGO, Itaú, Vivo, Firefly, Ideogram, Freepik × 2 larguras) e a Spline a 375 (timeout).

## Sessões

### Sessão 2 — 2026-10-24 (rodada 8, doc 32)
**Feito**
- Doc 32 (10 links, 10 sites, 10 apps; 1 MCP com aperto de mão) e este MD.
- Toolkits novos: `04_recursos/toolkits/pesquisa-na-vm/` (testado de ponta a ponta na VM) e `04_recursos/toolkits/sistema-de-ilustracao/` (auditor testado local e na VM; prompts sem teste de geração).
- 25 capturas no Drive; VM `fe-r08-32` desligada (as de outras frentes intocadas).

**Não feito (motivo)**
- Captura dos 7 alvos que bloquearam o IP do Colab: observados no navegador embutido (sem captura, porque a captura de lá não grava arquivo).
- Rodar o agente gerenciado do Gemini e os prompts do Nano Banana: falta `GEMINI_API_KEY` e o Antigravity é da conta do humano.
- Spline a 375: a página WebGL estourou o tempo da captura.

**Bloqueios:** nenhum que exija o humano para fechar esta rodada. Para gerar de fato: chave do Gemini (AI Studio, guardada como variável de ambiente ou no Colab Secrets) ou o Antigravity aberto pelo humano.

**Teste rodado:** passada completa da VM; `auditar_svg.py` local (2 SVG) e na VM (6 ícones); aperto de mão do Recraft MCP na VM.

**Próximo ato (orquestrador):** integrar o doc 32 no índice e no README de `04_recursos/toolkits/`; passar as 25 linhas acima ao inventário do `DRIVE.md`; citar `04_recursos/toolkits/pesquisa-na-vm/` no README de `04_recursos/ferramentas/` (ao lado de `capturar-telas.mjs`); registrar as erratas (Freepik → Magnific; Iconify); decidir com o humano se a branch `assets/spots-estados` roda no Antigravity.
