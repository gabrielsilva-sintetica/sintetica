# C2f — Melhorias da seção Clientes, levantadas no teste completo (MD de Execução)

> **Branch:** `feat/clientes-melhorias-antigravity` (worktree `C:\dev\Sintetica-wt\clientes-melhorias-antigravity`), cortada de `feat/painel-clientes-crm` depois da publicação do backend e da carga de dados.
> **Quem executa:** chat do Antigravity. **Data:** 2026-10-28.
> **Pedido do Gabriel:** "Ao terminar, testa tudo, veja tudo que pode melhorar e monta numa branch pro Antigravity fazer".
> **Quem junta:** o chat "Painel | Clientes e CRM" faz o merge, publica e confere no ar.

## RETOMADA
- **Estado:** não começou.
- **Próximo ato:** passo 1 do roteiro.

## Como foi testado
- **Tela local:** Next em `localhost:3140`, API em `127.0.0.1:8099` e Postgres `crm-api-pg` com a mesma carga de produção. Medidas 1440×900, 800×600 e 375×812.
- **No ar:** API no Fly (`sintetica-painel`), com rotas de clientes, CRM e rotinas, e dados de produção (5 clientes, 7 prospects).
- **Fluxos que funcionam:**
  - Carteira com busca e filtros.
  - Cliente com abas e linha do tempo.
  - CRM: arrastar entre etapas grava no banco, a gaveta edita o negócio, há tarefa pela gaveta e "Novo lead".
  - Rotinas: ligar, desligar e rodar agora.

## O que melhorar
Fica fora daqui o que já está com outras branches:
- gráficos, peças Gemini, herói e números: `feat/clientes-front-antigravity` (C2c);
- ícones, ilustrações de vazio e marcas: `feat/clientes-front-geradores` (C2d).

### CRM (esteira)
1. **Indicador de onde o cartão vai cair:** hoje a coluna acende, mas não há linha entre os cartões mostrando a posição. Desenhar uma linha de luz roxa na posição calculada por `destinoNoPonto` em `Crm.tsx`.
2. **Rolagem automática ao arrastar:** perto da borda do quadro (horizontal) e da coluna (vertical) a rolagem tem de acontecer sozinha. Hoje é preciso soltar e rolar.
3. **"+" no topo de cada coluna:** abrir o "Novo lead" já com a etapa da coluna.
4. **Ticket quebra linha** em colunas estreitas ("sem ticket" cai para baixo do nome). Ticket em linha própria ou nome com reticências, e "sem ticket" mais discreto (ou some).
5. **Fechado ganho × perdido:** a coluna Fechado mistura os dois. Separar em dois blocos dentro da coluna, com o perdido recolhido.
6. **Celular:** a esteira rola por coluna, mas não diz em qual etapa você está. Pôr abas ou pontos das 5 etapas acima do quadro, com a contagem, e tocar leva à coluna.
7. **Filtros na URL** (`?temperatura=quente&q=`), para o link do Vega e o voltar do navegador manterem o filtro.
8. **Gaveta do negócio:** tem 460 px (`Sheet` do kit), o que deixa o formulário apertado. Agrupar em seções recolhíveis (Negócio, Valores, Próximo passo, Dores e oferta), salvar com Ctrl+Enter e mostrar "salvo há X" no rodapé. Não mexer no `Sheet` de `packages/ui`: compor dentro dele.

### Carteira
9. **Números no celular:** os 4 números viram 4 blocos altos em coluna. Usar 2×2 no celular.
10. **Cartão do cliente:** altura mínima de 260 px deixa espaço vazio quando o resumo é curto. Ajustar e alinhar o rodapé. O chip "1 em execução" e a linha "tarefas do Vega 0/1" contam coisas diferentes: unificar a leitura (feitas, em execução, na fila).
11. **"Vega: nunca"** antes da primeira rotina: trocar por "primeira leitura amanhã às 07:30" (usar `next_run_at` da rotina `clientes-diario`).
12. **Ordenar e agrupar** a Carteira por quem precisa de atenção (tarefas bloqueadas e paradas há mais de 7 dias primeiro), com um selo "parado há X dias".

### Cliente
13. **Nome do segmento colado no nome** do herói: dar respiro e ritmo, com hierarquia nome → segmento → resumo.
14. **Prioridade P1–P5** com contraste baixo (barrinhas quase invisíveis). Aumentar o contraste e alinhar com os selos de temperatura.
15. **Aba Andamento:** recolher "Concluídas" por padrão e mostrar a data de conclusão. Nas tarefas em execução, mostrar o agente (`IconeDoAgente` quando a base visual estiver na main) e o link da execução.
16. **Âncoras das abas na URL** (`#contexto`), para o Vega e o Gabriel mandarem o link direto.

### Rotinas do Vega
17. **Linha do tempo das execuções:** mostrar as últimas 5 de cada rotina (ok, falhou, duração) em vez de só a última. Os dados estão em `painel.vega_routines` e nas conversas do Chat.
18. **Rodando agora:** com `last_status = running`, mostrar o Vega no estado "pensando" e o tempo correndo.

### Geral
19. **Estados de carregamento:** os esqueletos não têm a forma da tela final (cartão, coluna, herói). Desenhar esqueletos com a forma real.
20. **Teclado:** `/` foca a busca e `n` abre o "Novo lead" no CRM. Anunciar a mudança de etapa para leitor de tela (`aria-live`).
21. **Tela que pisca ao rolar:** o conteúdo abaixo da dobra aparece preto por um instante ao rolar rápido (entrada em cascata). Conferir com a casca nova e reduzir.

### Achados depois do merge das peças e dos gráficos (C2c + C2d)
22. **[FEITO pelo chat Clientes e CRM em 2026-10-28, não refazer]** **Funil com conversão acima de 100%** (`graficos/FunilEsteira.tsx`: "Em contato ↗ 120%", "Em proposta ↗ 125%"). A taxa divide uma etapa pela anterior, mas cada negócio está numa etapa só. Conversão certa é **quantos chegaram até a etapa ou além** ÷ **quantos chegaram até a anterior ou além**, e nunca passa de 100%. Teste de unidade com esses números.
23. **Números repetidos no CRM:** o funil (com total e soma) e os 4 `StatTile` logo abaixo mostram os mesmos totais. Fundir em um bloco só: o funil fica com etapas e valores, e os números com o que o funil não mostra (quentes, ganhos no mês, próximo passo atrasado).

24. **Funil no celular:** em 375 px as 5 etapas viram 5 blocos altos empilhados antes do quadro. No celular, mostrar o funil como uma faixa só (5 segmentos proporcionais, com número e toque para filtrar a coluna).

## Onde mexer
- **Seu território:** `apps/painel/features/clientes/**` (menos `api.ts`, `hooks.ts` e `types.ts`, que são dados) e um `melhorias.module.css` próprio, se precisar.
- **Não tocar:** `packages/ui` (chat "Vega em todas as telas"); `features/vega/*`, `app/layout.tsx`, login, home e chat (chat da main).
- **Ordem:** primeiro termine o roteiro `C2e-prompt-antigravity-junto-com-geradores.md` (acabamento conjunto, na branch `feat/clientes-front-antigravity`). Só depois comece este.
- **Antes de começar:** `git fetch origin`, depois `git merge origin/feat/painel-clientes-crm` (já tem as branches C2c e C2d juntadas) e `git merge origin/feat/clientes-front-antigravity` (o acabamento conjunto). Assim você trabalha por cima de tudo.
- **Peças que já existem e você deve usar, não recriar:** `pecas/Icones.tsx` (`IconeDaEtapa`, `IconeDaTemperatura`), `pecas/MarcaDoCliente.tsx`, `pecas/VazioDaSecao.tsx`, e os gráficos em `graficos/`.

## Roteiro
1. `npm ci` na raiz do worktree. Tela local em `localhost:3143` com `PAINEL_API_URL=http://127.0.0.1:8099`. Sessão local: cookie `sintetica_session` com JSON em base64url (`userId`, `email`, `role`, `createdAt`, `expiresAt`).
2. Captura de antes de `/clientes`, `/clientes/iocus` e `/clientes/crm`, em 1440×900 e 375×812.
3. Itens 1 a 24 (menos o 22, já feito), aplicados nas telas, cada um conferido na tela.
4. Captura de depois nas mesmas medidas.
5. `npm run typecheck` e `npx vitest run` em `apps/painel`; testes de unidade novos para as funções puras (ex.: posição do indicador, ordenação por atenção).
6. Commit e push da branch, este MD atualizado com o estado real e o próximo ato, e aviso ao Gabriel para o chat "Painel | Clientes e CRM" juntar.

## Regras do Gabriel
- Identidade visual aplicada em tudo (contrato 09).
- Polimento só conta se mudou posição e elementos.
- Nada criado e não usado.
- **Nenhuma regra de segurança, confirmação ou trava.**
