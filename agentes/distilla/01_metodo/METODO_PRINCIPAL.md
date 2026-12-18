# Método principal do Distilla

> **Este é o método ao qual todos os outros convergem.** Veio do Gabriel em 17/12/2026 e vale para todo projeto que use o Distilla. Os passos existem e devem ser seguidos na ordem. Pode-se pular de um passo para outro conforme a necessidade, mas um passo só é pulado se o Gabriel avisar explicitamente.

Este documento é o método completo. O [índice mestre](../INDICE_MESTRE.md) diz onde está cada recurso que cada passo usa.

---

## Visão geral

| Fase | Nome | O que entrega | Espera aprovação? |
|---|---|---|---|
| 1 | **Plano de Design** | brandbook (se faltar), benchmarking, plano de design desktop e mobile, Plano de Mockups | sim, no brandbook e no plano de design |
| 2 | **Plano de Execução** | Plano de Execução FrontEnd e um MD de execução por página | não |
| 3 | **Execução** | páginas e subpáginas criadas, em produção e testadas; teste final; polimento | não |

Onde ficam as entregas: no **projeto**, na pasta **Identidade Visual**. Se o plano for executado no site do projeto, o Plano de Execução FrontEnd fica numa subpágina **Site Institucional**, dentro de Identidade Visual.

---

## Fase 1 — Plano de Design

### 1.1 Brandbook (só se não houver)

- Se o projeto já tem brandbook, **pule este passo**.
- Se não tem, construa-o com base em tudo o que há de contexto: o projeto, o público, o objetivo, os processos e as tarefas, as cores escolhidas e as secundárias que você recomenda pela colorimetria, e as texturas e efeitos que façam sentido com o conceito.
- Conteúdo: tipografia, cores, texturas, estilo de design e de layout, estilo de desenhos e elementos, e o que mais for necessário.
- Entrega: **um PDF completo** com esses temas.
- **Espera aprovação.** Aprovado, salve na pasta Identidade Visual do projeto. Só então segue para o 1.2.

### 1.2 Benchmarking

- Pesquise sistemas, aplicativos, plataformas e painéis, e setores, nichos ou serviços e produtos parecidos.
- Faça cadastro onde for preciso, para conhecer de fato a plataforma, o painel, o aplicativo ou o site **inteiro**.
- **Mínimo de 10 opções diferentes.**
- Entrega: um **documento estruturado e detalhado**, que destrincha as telas e o script por trás do site ou da plataforma, e explica tudo o que foi percebido:
  - diferenças e semelhanças;
  - erros e problemas de UX Design;
  - sugestões, melhorias, recursos e features;
  - buracos de mercado que podem ser desenvolvidos e aproveitados;
  - recursos que parecem muito bons, e por quê.
- Salve na pasta Identidade Visual e **peça para continuar**.

### 1.3 Plano de Design

- Para o sistema, site, plataforma ou painel **que está em produção**.
- Desktop e mobile pensados **separadamente**, com coesão entre os dois.
- Use GPT e Gemini como auxílio.
- Organize tudo: elementos, ideias, conceitos, UX Design, features, botões, páginas, subpáginas, seções, blocos, cards, tipos de elementos e animações, MCPs, CLIs e repositórios sugeridos, benchmarking e o porquê das escolhas, sugestões secundárias e alertas.
- Entrega: **um PDF enorme, detalhado e bem formatado**. Nada pode ser pulado, ignorado ou escrito sem embasamento.
- Salve na pasta Identidade Visual. **Espera aprovação.** Só então segue para o 1.4.

### 1.4 Plano de Mockups

Para **cada página e subpágina**, em desktop e em mobile:

1. **Gere o mockup com o GPT.** O GPT recebe como referência:
   - de 2 a 4 parágrafos de contexto do projeto, conforme a necessidade;
   - o **brandbook completo**;
   - o **plano de design**;
   - **todos** os repositórios, MCPs, CLIs e recursos que o Distilla tem à disposição, por link, para enriquecer a sugestão.
2. **Crítica no Gemini.** Logo após cada mockup, envie ao Gemini **o mesmo contexto de referências, sem exceção**, junto do mockup, para uma crítica secundária.
3. **Melhore o mockup** com base na crítica.
4. Repita o ciclo 1–3 em cada mockup, até todas as páginas e subpáginas estarem prontas, **sem exceção**.

Entrega final: **um só PDF** bem formatado, o **Plano de Mockups**. Nele, cada página e subpágina:

- explica todas as funções, botões, blocos, cards etc.;
- desenha, sobre uma **cópia do mockup**, cada criação e como ela deve ser feita, para facilitar a execução real.

O Plano de Mockups tem também uma **seção de conexões**: todas as conexões, dependências e links entre páginas e botões, e toda conexão com banco de dados, backend etc., para que o que for criado seja de fato funcional.

---

## Fase 2 — Plano de Execução

### 2.1 Plano de Execução FrontEnd

- Antes de começar, leia o **brandbook**, o **plano de design** e o **plano de mockups**.
- Entrega: um PDF bem formatado e organizado, chamado **Plano de Execução FrontEnd**, salvo numa subpasta da Identidade Visual (ou na subpágina Site Institucional, se for executado no site do projeto).
- Ele precisa conter:
  - **a.** todos os componentes a serem gerados;
  - **b.** todas as animações a serem geradas;
  - **c.** todos os MCPs, CLIs e repositórios a serem usados para componentes React e demais componentes;
  - **d.** plano detalhado de como criar cada grupo de elementos, ícones, animações etc., **dividido por página e subpágina**. Dentro dele, **cada prompt na íntegra**, no método Prompt-Lens, com: para onde o prompt será enviado, para qual elemento, elementos ou animações ele serve, as **referências exatas** que serão enviadas em cada um e o porquê;
  - **e.** plano detalhado de implementação e código de cada página e subpágina, e as conexões entre elas e com o banco de dados e o backend.

### 2.2 MD de execução por página

- Crie um **MD para cada página**. Ele é lido para executar tudo o que o Plano de Execução FrontEnd prevê para aquela página.
- Cada MD traz **uma rotina** que gatilha a leitura do Plano de Execução FrontEnd e do Plano de Mockups.

---

## Fase 3 — Execução

### 3.1 Criação real

- Crie e implemente, de fato, **todos** os componentes, elementos, animações, botões, features, filtros, pop-ups etc. de **cada** página e subpágina, sem exceção.
- Use **sempre** todos os recursos: GPT, Gemini, Grok, os componentes React dos MCPs, as CLIs e os repositórios do Distilla.

### 3.2 Página a página

1. Ao terminar uma página, ela vai **direto para produção** e é **testada de verdade**.
2. O teste confirma que ficou como no mockup e que tudo funciona: clicar em **todos** os botões, preencher os campos da página, abrir cards e blocos, e testar tudo o mais. Botões que gravam dado (pagamento, envio, exclusão) são testados em produção com dado de teste, por decisão do Gabriel em 17/12/2026.
3. Monte um **relatório pós-teste** da página.
4. Faça a correção e a criação dos elementos e componentes que faltarem; depois, a **execução completa da correção** e o envio para produção.
5. **Teste completo de novo.** Repita os passos 3 a 5 até estar tudo certo.
6. Só então siga para a próxima página.

### 3.3 Teste final

- Ao terminar todas as páginas, faça um **teste final de todas as páginas e subpáginas**.

### 3.4 Polimento

- Depois do teste final, **5 rodadas de polimento**, até o fim, sem parar entre elas. Cada rodada analisa UX Design, elementos e componentes.
- Em cada rodada, são geradas mais animações, elementos, componentes e botões, e a página e a subpágina são reorganizadas quando necessário.
- Critério de parada: ter os **melhores componentes possíveis** e fazer o processo e a função de cada página do jeito **mais rápido e fácil** possível.

> **Decisão (17/12/2026):** o Gabriel escolheu **5 rodadas** de polimento. A descrição original dele falava em 4; o número adotado é 5, igual ao [DISTILLA.md](../DISTILLA.md) (§4) e à seção 1 do [índice mestre](../INDICE_MESTRE.md).

---

## Modelos de cada entregável

| Entregável | Passo | Modelo |
|---|---|---|
| Brandbook | 1.1 | [brandbook.md](modelos/brandbook.md) |
| Benchmarking | 1.2 | [benchmarking.md](modelos/benchmarking.md) |
| Plano de Design | 1.3 | [plano-de-design.md](modelos/plano-de-design.md) |
| Plano de Mockups | 1.4 | [plano-de-mockups.md](modelos/plano-de-mockups.md) |
| Plano de Execução FrontEnd | 2.1 | [plano-de-execucao-frontend.md](modelos/plano-de-execucao-frontend.md) |
| MD de execução por página | 2.2 | [md-de-execucao-por-pagina.md](modelos/md-de-execucao-por-pagina.md) |
| Relatório pós-teste | 3.2 | [relatorio-pos-teste.md](modelos/relatorio-pos-teste.md) |

Cada modelo traz, no início, os exemplos reais de onde a estrutura foi tirada. Nenhum dado de cliente foi copiado para eles.

---

## Como este método se encaixa no resto do Distilla

- **Modos do Distilla** (seção 1 do índice mestre): `plano` corresponde, de forma aproximada, às Fases 1 e 2; `polimento` corresponde à rodada da Fase 3.4. Esta correspondência é para orientar a leitura, não é uma regra nova.
- **Geradores** (seção 3.4 do índice mestre): GPT para mockups e peças, Gemini para crítica, Grok para variação.
- **Prompt-Lens** (seção 3.5 do índice mestre): o mini, de 8 blocos, está lá; o método completo fica fora desta pasta, em [02_PROMPT_LENS.md](../../../continuidade/multi_agent_continuity/02_PROMPT_LENS.md).
- **Antigravity** (seção 3.7 do índice mestre): continua disponível. Este método não o cita.
