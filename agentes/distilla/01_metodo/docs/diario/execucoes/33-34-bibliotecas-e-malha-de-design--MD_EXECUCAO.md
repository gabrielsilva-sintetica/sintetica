# MD de execução — `33-34-bibliotecas-e-malha-de-design`

```
Projeto:     aprendizado_frontend
Branch:      rodada-07 (entra no commit da rodada)
Assignee:    Claude Code — chat orquestrador
Packet:      pedidos do humano em 2026-10-24: (1) "busque mais sites como shadcn e react bits… absorva os scripts e MCPs
             e CLIs… busque mais 10 sites"; (2) "busque também 2 apostilas grandes e recentes e confiáveis sobre design
             gráfico… montar índices e conexões e treinamentos e, o principal, conectar os conceitos de design com os
             repositórios e scripts e componentes… tudo interconectado"; (3) usar o modelo de computação terceirizada do
             Prompt-Lens (VM do Colab + scripts) e ler o notebook Get_started_managed_agents do Gemini cookbook
Ref_commit:  11d93d6
Aberta em:   2026-10-24
Atualizada em: 2026-10-24
Estado da branch: concluída
```

## Aceite
- [x] 10 bibliotecas novas (sem repetir docs 15–17): CLI, MCP, registry, skills, medidas → `33_bibliotecas_componentes_cli_mcp.md`.
- [x] 2 apostilas lidas (BCcampus CC BY; Butterick 2.ª ed.) → índice, mapa capítulo → conceito, tensões (`03_conhecimento/design/fontes.md`).
- [x] Malha `03_conhecimento/design/`: 17 conceitos com cabeçalho YAML, mapa/índice reverso/grafo gerados, rodapé em cada tópico,
  trilha de treino, glossário (`34_apostilas_design_grafico_e_malha.md`).
- [x] Script de manutenção com conferência: `04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` (0 pendências).
- [x] Toolkit construído do que foi útil: `04_recursos/toolkits/direcao-de-design/` (brief, espinha de tokens, taxonomia, skill).
- [x] Computação pesada na VM do Colab (`fe-r07c`): 10 clones + medição + inventário, sondagem web, download e
  extração das apostilas, fichas de apps. Local: só texto.
- [x] Notebook de Managed Agents lido e repassado à sessão 5B, que o pôs em `04_recursos/toolkits/geracao-de-imagens/agente_gerenciado.py`.

## Tópicos

### T1 — Terceirização de computação
Estado: feito
Log:
- 2026-10-24 — Lidos `C:\dev\VELUNA-wt-main\tools\colab\README.md`, `VM_COMO_USAR_NO_METODO.md` e as memórias do VELUNA
  (máximo na VM, não esperar a VM, recriar VM caída, VM fica no ar, um item por vez). Colab CLI 0.7.4 no WSL ativa
  (oauth2, saldo 268,7 UC). Sessão própria `fe-r07c` (CPU, 12 GB, Node 20, poppler instalado na VM).
- 2026-10-24 — Operador mínimo no scratchpad (novo/roda/fundo/log/sobe/traz/para). Primeira leitura de log caiu com erro de
  conexão do kernel (conhecido no Prompt-Lens); a repetição funcionou. Memória do projeto gravada
  (`computacao-pesada-na-vm-colab`).
- 2026-10-24 — Coordenação: 5B ficou com os 30 vídeos (doc 31), o kit de imagem e o de vídeo; 7B fechou o doc 30 com 30
  vídeos; 5A fez o doc 32. Sem colisão de arquivos.

### T2 — Dez bibliotecas (doc 33)
Estado: feito
Log:
- 2026-10-24 — Escolha por ausência na base (grep): tweakcn, Kokonut, Eldora, SmoothUI, Uiverse, daisyUI, Flowbite, Nuxt
  UI, Intent UI, Chakra v3 (Skiper UI sem repositório oficial → Intent UI; Magic UI já no doc 15).
- 2026-10-24 — VM: clones rasos com `--filter=blob:limit=2m`, `medir-repo.py`, `inventario.py` (virou
  `04_recursos/ferramentas/inventariar-biblioteca.py`), sondagem `llms.txt`/registry/MCP por curl; 464 arquivos de agente (skills,
  MCP, AGENTS) trazidos e lidos.

### T3 — Apostilas e malha (doc 34)
Estado: feito
Log:
- 2026-10-24 — 4 buscas por apostila aberta recente: nenhuma de 2022–2026 com a abrangência pedida; escolhidas BCcampus
  (CC BY, 72,7 mil palavras) e Butterick (155 páginas). Download e texto na VM; leitura dos caps. 1–4.2 e de ~60 páginas.
- 2026-10-24 — 17 conceitos escritos; duas afirmações sem medição (cores de Hermès/Acne; "sem bordas" na Pentagram)
  corrigidas para o que foi medido antes de seguir.
- 2026-10-24 — Gerador rodado: 17 conceitos, 34/36 tópicos (01 e 30 fora do escopo), 16 docs, 65 repositórios locais,
  10 estudados na VM, 410+ ligações, 0 pendências.

### T4 — Integração
Estado: feito
Log:
- 2026-10-24 — `04_recursos/mcp/catalogo.md` + `mcp.json.exemplo` (Nuxt UI HTTP, Chakra 2.1.1, Flowbite 1.1.5; Eldora e Blueprint
  como "não usar/pago"); `04_recursos/links/componentes.md`; toolkits e ferramentas README; AGENTS, METODO §5/§8/§9/§14, agente.

## Sessões

### 2026-10-24 — orquestrador
- Feito: T1–T4.
- Não feito: aperto de mão dos MCPs novos (exigiria baixar pacotes; o do Nuxt UI respondeu 405 ao GET, como esperado);
  teste da skill `revisao-de-design` num projeto real; apagar `04_recursos/toolkits/nano-banana-antigravity/` (exclusão bloqueada
  pelo ambiente; decidido manter a pasta, marcada como absorvida, porque os docs 30 e 32 citam os prompts por arquivo).
- Teste rodado: `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` → 0 pendências.
- Próximo ato: fundir `04_recursos/ferramentas/yt-legendas/` (7B) em `04_recursos/toolkits/estudo-de-videos/` (5B); aperto de mão dos MCPs do
  doc 33 na VM; aplicar a trilha de treino ao Portal.
