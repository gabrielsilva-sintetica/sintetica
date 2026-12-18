---
id: decisao-registrada-e-medicao
titulo: "Decisão registrada e medição (os pares do treino)"
familia: processo
grupo: decisao
pergunta: "o que decidimos, por quê, quem decidiu, como saberemos se deu certo — e deu?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "M. Nygard (Cognitect), Documenting Architecture Decisions (2011-11-15): ADR com título numerado, contexto, decisão, status e consequências; 1–2 páginas; nunca apagar, marcar como substituída — 2026-10-28"
  - "Atlassian Team Playbook, DACI (Driver, Approver, Contributors, Informed; um aprovador só; 3–6 pessoas), atlassian.com/team-playbook/plays/daci — 2026-10-28"
  - "K. Rodden, H. Hutchinson, X. Fu (Google), Measuring the User Experience on a Large Scale (CHI 2010): HEART e Objetivos → Sinais → Métricas, lido no PDF — 2026-10-28"
  - "doc 31 R06 (achado entregue como decisão; uma mudança visível) e R08 (IA na avaliação só com taxa de acerto), legendas — 2026-10-24"
  - "doc 26 C15 (A/B: hipótese, KPI, amostra e SRM escritos antes; 10 mil usuários/mês), texto-base — 2026-10-23"
  - "MANIFESTO.md, Pilar 3 (pares situação → decisão → resultado medido treinam o modelo de polimento) — 2026-10-24"
  - "conceito 16 (princípios em ordem de desempate; toda decisão visual cita princípio ou conceito) — 2026-10-27"
medidas:
  - "toda decisão de design relevante tem registro numerado com contexto, opções, decisão, status e consequências, em ≤ 2 páginas | revisão da pasta de decisões | Nygard (ADR)"
  - "cada decisão tem 1 aprovador nomeado e data | leitura do registro | Atlassian DACI"
  - "cada decisão tem ≥ 1 métrica com linha de base e limiar escritos ANTES da mudança, e a medida depois | registro + ferramenta da métrica (Lighthouse, analytics, SEQ) | HEART/GSM"
  - "registros fechados (com medida depois) ÷ registros abertos há mais de 30 dias | contagem | seção Como medir"
topicos: [26, 29, 30]
docs: [26, 31, 19, 34]
repos: [growthbook, lighthouse-ci, msw, vitest, sentry-javascript, umami]
vm: []
ferramentas: [gerar-mapa-de-design.mjs, mcp-aperto-de-mao.mjs]
toolkits: [direcao-de-design]
starter_kit: []
links: [ux-pesquisa.md, desempenho.md]
mcp: [lighthouse-mcp, "@growthbook/mcp"]
conceitos: [processo-e-brief, pesquisa-e-teste-com-usuarios, benchmarking-e-repertorio, consistencia-e-arquitetura-de-marca, experimentacao, atrito, velocidade-de-carga]
tensoes: []
---

# 64 — Decisão registrada e medição (os pares do treino)

## Em uma frase
Toda decisão de design que importa vira um registro curto — situação, opções, decisão, quem aprovou, conceito e
evidência citados, métrica com linha de base e limiar **antes**, e o resultado medido **depois** —, e esse par
"situação → decisão → resultado medido" é a memória do produto e o material de treino do agente de polimento.

## Quando importa e quando não usar
- Importa em toda mudança que custa caro desfazer ou que afeta métrica (navegação, checkout, identidade, tokens,
  arquitetura de página), quando dois princípios do brief brigam, quando um achado de teste ou benchmark vira mudança,
  e quando um agente decide sozinho.
- Sinais: "por que isso está assim?" sem resposta; decisões revertidas e refeitas; métrica escolhida depois do
  resultado; ninguém sabe quem aprovou; relatório de pesquisa sem mudança.
- **Não use** para micro-ajustes reversíveis em minutos (um espaçamento, um texto de tooltip): o custo do registro
  passa o da decisão. O desenho do experimento A/B é do conceito experimentação (61, frente D); aqui é o registro e a
  medida de qualquer decisão, com ou sem A/B.

## O que a evidência diz
- [LIDO 2026-10-28: Nygard, Documenting Architecture Decisions, 2011-11-15] Registro de decisão (ADR): título curto
  **numerado**, **contexto** (forças em jogo, sem julgamento), **decisão** ("Vamos…", voz ativa), **status** (proposta →
  aceita → substituída) e **consequências** (positivas, negativas e neutras). **1–2 páginas**; números sequenciais nunca
  reaproveitados; decisão revertida **não se apaga**: fica marcada como substituída, apontando a nova. Mora no
  repositório, em Markdown.
- [LIDO 2026-10-28: Atlassian, DACI] Papéis: condutor (leva até a decisão na data), **um aprovador só** ("uma
  pessoa — sim, uma"), contribuidores (voz, sem voto) e informados. Grupo de **3–6** pessoas, ~60 min. Modelo: contexto
  em 1–2 frases, dados relevantes, critérios, tabela de opções (prós, contras, custo), ações e resultado. [NÃO
  CONFIRMADO 2026-10-28: o "25% mais chance de cumprir prazos" que a página atribui a uma pesquisa da McKinsey; estudo
  não lido].
- [LIDO 2026-10-28: Rodden, Hutchinson e Fu, CHI 2010, PDF] **HEART**: felicidade (atitude: satisfação, facilidade
  percebida), engajamento, adoção, retenção e sucesso na tarefa (eficácia e eficiência). Nem toda categoria serve a todo
  projeto, mas o quadro força decidir **explicitamente** quais entram. Processo **Objetivos → Sinais → Métricas**:
  primeiro o objetivo (sem se preocupar se dá para medir), depois o comportamento ou atitude que indica sucesso, por
  fim a métrica; aplicado em mais de 20 produtos do Google. Métrica que não liga a um objetivo não ajuda a decidir.
- [LIDO 2026-10-24: doc 31 R06, legenda] Achado de pesquisa entregue **como decisão** (destaques, decisão em jogo,
  trocas, evidência, próximo passo), num lugar fácil de achar; o sinal de que a pesquisa valeu é uma mudança visível.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C15, texto-base] Experimento só com hipótese (o que muda, para quem, resultado
  esperado), KPI, amostra e duração definidos **antes**, sem espiar; três resultados possíveis (ganhou, perdeu,
  inconclusivo), e todos ensinam.
- [LIDO 2026-10-24: doc 31 R08, legenda] Decisão tomada por IA só com taxa de acerto conhecida; o caminho que funcionou
  põe o gerativo numa caixa e decide por regras escritas.
- [LIDO 2026-10-24: MANIFESTO.md, Pilar 3] O uso do repositório deve gerar pares situação → decisão → resultado medido,
  que treinam o modelo de polimento.

## Regras de decisão
- **Decisão cara de desfazer → registro antes de executar**, com título numerado, contexto, opções, decisão, status e
  consequências, em ≤ 2 páginas [LIDO 2026-10-28: Nygard, ADR].
- **1 aprovador nomeado** por decisão, com data; contribuidores opinam, não votam [LIDO 2026-10-28: Atlassian DACI].
- **Métrica antes da mudança**: ≥ 1 métrica ligada a um objetivo (Objetivos → Sinais → Métricas), com linha de base e
  limiar de sucesso escritos antes; sem isso, a decisão não é medida, é torcida [LIDO 2026-10-28: Rodden et al., HEART].
- **Escolha a categoria HEART pela decisão**: mudança de clareza → sucesso na tarefa (SEQ, taxa de conclusão;
  [63](63-pesquisa-e-teste-com-usuarios.md)); mudança de carga → métrica técnica (LCP ≤ 2,5 s no p75, web.dev — família
  qualidade); mudança de marca → reconhecimento ([44](44-identidade-e-assinatura-visual.md)).
- **Toda decisão cita** o princípio do brief que venceu ([16](16-processo-e-brief.md)) e o conceito do índice com a
  evidência usada; sem citação, é gosto.
- **Revertida → novo registro** que substitui o antigo; nunca apagar nem reescrever o antigo [LIDO 2026-10-28: Nygard].
- **Medida depois em ≤ 30 dias** da entrega (ou no fim do experimento) e o registro é fechado com o número
  [INFERÊNCIA 2026-10-28: prazo deste repositório para manter os pares vivos; nenhuma fonte lida fixa o prazo].
- **Resultado inconclusivo também se registra** (doc 26 C15): é par de treino tão útil quanto o ganho.
- **Agente que decide sozinho** grava o mesmo registro, com a regra aplicada e a taxa de acerto conhecida da regra
  (doc 31 R08).

## Como vira interface
- Não é tela: é arquivo. Pasta `docs/decisoes/` do produto, um arquivo por decisão (`0007-cor-de-acao-unica.md`):

  ```
  # 0007 — Cor de ação única     status: aceita (2026-10-28) · aprovador: <nome> · substitui: —
  Situação: dois roxos de ação entre páginas (medido: medir-assinatura-de-marca.py)
  Opções: (a) manter · (b) unificar em 1 token · (c) unificar e mudar o tom    → decisão: (b)
  Princípio do brief / conceito: P4 "o sistema vence a exceção" · conceitos 44 e 47
  Métrica: diferenças de cor de ação entre páginas — antes 1 · limiar 0 · depois: <data, valor>
  Consequências: + reconhecimento; − ajuste em 12 componentes
  ```

- O registro é o **par de treino** do Pilar 3: situação (com medida), decisão (com conceito), resultado (com medida).

## Tokens e componentes
- Liga-se aos tokens pelo lado das decisões: toda mudança de token de marca ou de sistema ([46](46-sistema-de-design.md),
  [47](47-consistencia-e-arquitetura-de-marca.md)) passa por registro.
- Peças do repositório e para quê:
  - métrica técnica antes × depois: [tópico 26](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md),
    `lighthouse-mcp` (`04_recursos/mcp/catalogo.md`), [lighthouse-ci](https://github.com/GoogleChrome/lighthouse-ci) (no
    `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina) para comparar por PR;
  - experimentos e flags: [growthbook](https://github.com/growthbook/growthbook) (idem, não clonado nesta máquina) e
    `@growthbook/mcp` (`04_recursos/mcp/catalogo.md`);
  - checklist de entrega: [tópico 29](../../topicos/29-checklist-qa-final.md); índice e tabela de confiança, onde as
    erratas registram decisões revertidas: [tópico 30](../../topicos/30-mapa-de-evidencias-e-indice.md);
  - brief com "Registro de mudanças" datado: `04_recursos/toolkits/direcao-de-design/brief-de-design.md` §7;
  - o grafo do índice (`04_recursos/ferramentas/gerar-mapa-de-design.mjs` → `03_conhecimento/design/grafo.json`) é de onde o agente tira os ids de
    conceito que cada registro cita.

## Piso técnico
- Registro em Markdown no repositório (texto, versionado, sem ferramenta paga); nada de dado pessoal nem segredo.
- Métrica de produto coletada com consentimento ([tópico 19](../../topicos/19-terceiros-consent-analytics.md)) e,
  quando der, no servidor (sem JS de terceiro obrigatório).
- Decisão que reduz acessibilidade, desempenho ou CSP abaixo do piso não é aprovável: o piso vence (conceito 16).

## Evidência de mercado
- [LIDO 2026-10-28: Nygard/Cognitect] ADRs como prática de engenharia: curtos, numerados, imutáveis, no repositório.
- [LIDO 2026-10-28: Atlassian Team Playbook] DACI com um aprovador e modelo de opções em tabela.
- [LIDO 2026-10-28: Google, Rodden et al. 2010] HEART e Objetivos → Sinais → Métricas em mais de 20 produtos do Google.
- [LIDO 2026-10-27: conceito 16, Shape Up] 37signals registra apetite, solução e fora de escopo antes de construir —
  outro formato do mesmo contrato.

## Como medir
1. **Cobertura:** decisões caras do último ciclo × registros existentes; limiar: 100% com registro.
2. **Completude:** cada registro tem aprovador, data, conceito citado, métrica com linha de base e limiar antes.
3. **Fechamento:** registros com medida depois ÷ registros com mais de 30 dias; meta 100%.
4. **Uso no treino:** registros fechados viram linhas "situação → decisão → resultado" (formato acima) prontas para o
   agente; contar quantas por ciclo.

## Treino
1. Escreva o registro de uma decisão recente sua no formato acima, com a métrica que **deveria** ter sido escrita
   antes; marque o que faltou.
2. Aplique Objetivos → Sinais → Métricas a uma tela de cadastro: 2 objetivos, 2 sinais cada, 1 métrica com limiar
   cada, e diga quais categorias HEART ficaram de fora e por quê.
3. Reverta uma decisão fictícia: novo registro que substitui o antigo, sem apagá-lo.

## Tensões e erros comuns
- **Registro × velocidade:** registrar só o que é caro de desfazer; o resto vai no PR.
- **Métrica de vaidade:** número que sobe sem ligar a objetivo (visitas) no lugar de sucesso na tarefa.
- Métrica escolhida depois do resultado; decisão sem aprovador; registro apagado na reversão; inconclusivo não
  registrado; agente decidindo sem deixar rastro.

## Onde aplicar
- **Landing:** mudança de título, oferta ou CTA com métrica (conversão por fonte) antes e depois.
- **Loja:** mudanças de checkout e de página de produto com registro e taxa de conclusão.
- **SaaS/painel:** mudanças de navegação e de tokens com registro; métricas HEART por módulo.
- **App:** mudanças de onboarding com retenção de 7 dias como métrica [INFERÊNCIA 2026-10-28: exemplo de métrica de
  retenção, sem fonte de limiar].

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [26](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md) · [29](../../topicos/29-checklist-qa-final.md) · [30](../../topicos/30-mapa-de-evidencias-e-indice.md)
- **Docs:** [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md) · [19](../../../02_estudos/06_componentes-e-ferramentas/19_mcps_clis_skills_testados.md) · [34](../../../02_estudos/02_fundamentos-e-receitas/34_apostilas_design_grafico_e_malha.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [growthbook](https://github.com/growthbook/growthbook) · [lighthouse-ci](https://github.com/GoogleChrome/lighthouse-ci) · [msw](https://github.com/mswjs/msw) · [vitest](https://github.com/vitest-dev/vitest) · [sentry-javascript](https://github.com/getsentry/sentry-javascript) · [umami](https://github.com/umami-software/umami)
- **Ferramentas:** [gerar-mapa-de-design.mjs](../../../04_recursos/ferramentas/gerar-mapa-de-design.mjs) · [mcp-aperto-de-mao.mjs](../../../04_recursos/ferramentas/mcp-aperto-de-mao.mjs)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Links:** [ux-pesquisa.md](../../../04_recursos/links/ux-pesquisa.md) · [desempenho.md](../../../04_recursos/links/desempenho.md)
- **MCPs:** [lighthouse-mcp](../../../04_recursos/mcp/catalogo.md) · [@growthbook/mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Processo de design e brief](16-processo-e-brief.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md) · [Consistência e arquitetura de marca](47-consistencia-e-arquitetura-de-marca.md) · [Experimentação](61-experimentacao.md) · [Atrito: pedir pouco](59-atrito.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md)
- **Quem aponta para cá:** [Processo de design e brief](16-processo-e-brief.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Consistência e arquitetura de marca](47-consistencia-e-arquitetura-de-marca.md) · [Atrito: pedir pouco](59-atrito.md) · [Experimentação](61-experimentacao.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md)
<!-- ligacoes:fim -->
