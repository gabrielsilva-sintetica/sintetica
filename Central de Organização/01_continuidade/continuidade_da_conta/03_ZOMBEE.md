# Zombee — como se constroem, treinam e melhoram agentes conversacionais (vigente em 15/10/2026)

```
pasta:      agents/zombee/  (pode ser aberta sozinha como projeto: GUIA_DO_PROJETO.md cobre esse caso)
plataforma: Sim Studio (fluxos em JSON), WhatsApp por Periskope ou UAZAPI, Google Drive/Sheets, CRM próprio
CRM:        outro repositório — C:\dev\Zombee-Plataforma (GitHub gabrielsilva-sintetica/zombee-plataforma)
casos:      São José Viagens, IOCUS Park, Via Permuta (produção, dissecados) · DOIZ (SDR + treinamento, out/2026)
```

## 1. A regra que governa todas as outras

> **A LLM interpreta; a Function decide.**

Antes de escrever qualquer bloco: isto é interpretação de linguagem natural ou é decisão? Decisão (gravar, roteirizar, mudar
status, enviar, encerrar) sai de **campo tipado** lido por Condition ou Function, nunca de texto livre do modelo. Todo Agent que
alimenta decisão tem `responseFormat` com o campo booleano ou enumerado, e o Condition compara com `=== true` ou `=== "literal"`.

## 2. Ritual de leitura (não ler a pasta toda)

1. `COMO_LER_E_BUSCAR.md` (MD mestre) → 2. `CLAUDE.md` → 3. `README.md` (mapa) → 4. `METODO/00`–`07` só os que a tarefa pede
(`00`, `01`, `05` para agente novo; `03` para correção; `02` para prompt) → 5. a skill do assunto → 6. o catálogo do bloco/trigger
→ 7. o `API.md` da integração → 8. logs (`HISTORICO_EXECUCAO.md`, `PLANOS/00_indice.md`, `test-runs/*/EXECUCAO.md`) **só se
precisar** → 9. JSON de fluxo por último, só o trecho necessário.

**O repositório é a fonte, não a memória.** Antes de afirmar sintaxe, campo, operação, limite ou comportamento do Sim Studio,
procurar e **citar o arquivo**; seguir os links dentro dos MDs; o que não está no catálogo não existe até prova em contrário ("não
encontrei em X, Y e Z" + link oficial).

### Hierarquia de autoridade (da mais forte à mais fraca)

| # | Fonte | Por quê |
|---|---|---|
| 1 | `_fontes/simstudio-catalogo/blocos/<type>.md` e `triggers/` | gerado executando o código oficial do Sim (364 blocos, 509 triggers, commit registrado) |
| 2 | `https://docs.sim.ai/integrations/<type>` e o link oficial de cada `API.md` | documentação do fornecedor |
| 3 | `_fontes/apis-simstudio/**/API.md` (303 integrações + 71 triggers) | como cada integração funciona, com pendências declaradas |
| 4 | Skills `agents/zombee/.claude/skills/simstudio-*` (9) e `periskope-api` | regras de uso e armadilhas (auditadas em `AUDITORIA_skills.md`) |
| 5 | `METODO/` | como o Zombee pensa e decide (arquitetura, prompts, guardas) |
| 6 | `_fontes/fluxos/` (+ `reescritos/*.json`) | evidência de produção |
| 7 | memória do modelo | último recurso, rotulada como não verificada |

Divergência 1 × 4: vale o catálogo e a divergência se registra. `API.md` × link oficial: vale o link e o `API.md` se atualiza
(com data no fim do arquivo).

**Skills:** as vigentes estão em `agents/zombee/.claude/skills/` (carregam em sessão aberta na pasta do Zombee; fora dela, ler o
`SKILL.md` pelo caminho). A cópia em `.agents/skills/` na raiz do monorepo é **desatualizada** (02/10): não usar.
As três armadilhas que mais custam: **Function é `.result.`**, **Sheets é `.values` (matriz 2D)**, **Agent com schema expõe o
campo na raiz**.

## 3. O método (`METODO/`)

| arquivo | conteúdo |
|---|---|
| `00_o_que_e_zombee.md` | o que é, para que serve |
| `01_arquitetura_canonica.md` | as seis responsabilidades (ingestão, normalização, resolução de identidade, interpretação, decisão/persistência, devolutiva), o esqueleto canônico, o contrato do `extrairDados` (`try/catch` total, retorno seguro, `motivoSkip` nomeado, telefone normalizado como `lead_id`), dreno de ensaio |
| `02_prompts.md` | um Agent ou dois (schema > ~10 campos ou tom comercial importante = dois: um decide, outro redige), esqueleto de prompt (§10), checklist (§11) |
| `03_guardas_e_robustez.md` | checklist de guardas, da mais barata (allowlist, triagem determinística) à mais fina; catálogo "Modos de falha confirmados" |
| `04_telemetria_e_atribuicao.md` | `zb_eventos`, `zb_lead`, `zb_atribuicao`, `zb_conversao`; `zbLog` ligado antes do 1.º teste |
| `05_como_criar_editar_melhorar.md` | o procedimento (abaixo) |
| `06_abstracao_de_provedor.md` | contrato canônico de entrada/saída e adaptadores Periskope e UAZAPI (UAZAPI recomendada como principal; guarda contra `@g.us`) |
| `07_dashboard_e_notificacao.md` | painel e notificação: o único destino é a API do CRM interno (nada de ferramenta de terceiro não pedida) |

### O que já se sabe de mais caro

- Separar **ler, decidir e redigir** em Agents distintos; o redator recebe só o que pode citar (padrão IOCUS), nunca a cópia das
  referências do estrategista.
- Agent nunca decide sozinho quando a decisão cruza planilha ou CRM: entrega campo, uma Function decide.
- Classificador de papel decide pela **última mensagem do bot + mensagem atual**, não só pelo histórico.
- Todo envio com mais de um Agent a montante lê `A || B || ""` e para com `mensagem_vazia` antes do `fetch`.
- Mensagem lateral (agradecimento, pergunta) tem caminho próprio; compra confirmada gera registro.
- Allowlist exata, `idempotencyField` ligado, `conversationId` = telefone, resposta do bot gravada na memória, todo campo de
  decisão em `properties` **e** `required`, nenhum bloco sem edge viva.
- Kill-switch de conversa pode viver como mensagem na memória; **credencial nunca em texto no código do fluxo**.
- O export do Sim **omite** credencial, `spreadsheetId` e nome de aba: são passos manuais de Gabriel.

## 4. Procedimentos

### 4.1 Criar um agente do zero

0. **Gabriel descreve o fluxo** (num chat dedicado). O agente **não desenha a lógica por conta própria**: confirma a estrutura com
   Gabriel e a registra em `test-runs/<Agente>/BRIEFING.md` (objetivo, canal, quem fala com o bot, dados lidos e gravados, o que é
   decisão e o que é texto, passos manuais, riscos), sem dado de cliente literal no método.
1. Escrever as seis responsabilidades do domínio (`01` §1); se alguma não tem resposta, o desenho não está pronto.
2. Decidir um Agent ou dois (`02` §1); papéis; grupo × privado; compra × venda; triagem determinística antes do 1.º Agent.
3. Esqueleto de `01` §2 com nomes do domínio; `extrairDados` pelo contrato; prompts pelo esqueleto de `02` §10.
4. Checklist de `03` e de `02` §11 **no desenho**, não depois do bug.
5. Bloco a bloco: `type` e `id` de campo do catálogo (`subBlocks.<id>.value`, respeitando "aparece quando" e obrigatórios),
   formato do valor de `_fontes/simstudio-catalogo/TIPOS_DE_CAMPO.md`, armadilhas da skill, integração pelo `API.md`. Citar o arquivo.
6. Gerar o export com `.claude/skills/simstudio-api-cli/scripts/reconstruir-fluxo.mjs` a partir da especificação (`blocos` +
   `conexoes`) e validar offline com `validar-fluxo.mjs` (modo `--alvo import`); seguir as edges a partir do gatilho.
7. Testar as Functions fora do Sim com entradas simuladas (padrão `testar_funcoes.mjs` do DOIZ-SDR: 60 verificações).
8. Dreno de ensaio e `zbLog` antes de qualquer webhook de produção.
9. Registrar em `test-runs/<Agente>/EXECUCAO.md` a cada decisão ou bloco fechado (Feito / Validado / **NÃO validado** / Falta, por
   lote), com `README.md` na pasta.
10. Padrão ou defeito que generaliza → `PROPOSTA_ATUALIZACAO_METODO.md` na pasta do agente (não editar o método no meio da execução);
    ao terminar, a lição volta a `METODO/00–04` (um agente corrigido sem a lição voltar ao método é conhecimento perdido).

### 4.2 Editar um agente a partir de um JSON recebido

Carregar a skill de sintaxe → ler o JSON para **aplicar o método**, não para descrevê-lo (quantos Agents, o que cada um decide ou
redige, quais guardas faltam, se há telemetria) → diagnosticar primeiro pelo catálogo "Modos de falha confirmados" de `03` → entregar
no formato da §5.

### 4.3 Melhorar (sem incidente aberto)

Passar o checklist de `03` inteiro, na ordem (allowlist ausente vale mais que ajuste de fraseologia).

## 5. Formato de entrega (pedido de Gabriel, várias vezes)

1. **Artefato inteiro, nunca diff em prosa**: system prompt completo, user prompt completo, schema completo, código do Function completo.
2. **Onde colar** cada artefato, pelo nome do bloco.
3. **Ordem de aplicação**, numerada.
4. **Arestas a religar**, com o fluxograma final em texto.
5. **O que sobra de manual** — e esta lista vai **na mesma mensagem que entrega o JSON**, logo após o envio do arquivo, uma linha por
   item: bloco → o que fazer → onde fica o campo (token/chave, credencial OAuth de cada bloco e de cada ferramenta de Agent, variáveis,
   IDs não preenchidos, webhook no provedor, deploy, compartilhamento no Drive). Sem nada: "nada manual".

Regras de entrega:
- **Preencher tudo que não é segredo e que já se tem** (telefone, IDs de arquivo/pasta, URLs). Só segredo fica para Gabriel, como
  **constante visível no topo do código do bloco**, com guarda que devolve erro nomeado (`token_nao_preenchido`) — o padrão que já
  provou funcionar — em vez de variável de ambiente dentro de código não provada.
- **Edição pequena = só o delta** (prompt, código ou ficha do bloco novo campo a campo) e onde colar/ligar. **Não reenviar o JSON
  inteiro** (reimportar cria workflow novo, muda a URL do webhook e apaga as credenciais já ligadas). Fluxo inteiro só quando pedido.
- Sem placeholder, sem "M0N", sem "repita para os outros".
- Nenhuma chave de API real sem Gabriel entregar; nenhum recurso em conta de terceiro sem perguntar conta e ação.
- **Nenhum JSON gerado por este projeto foi importado no Sim ainda** (15/10): o primeiro agente novo é o primeiro teste real; pedir a
  Gabriel o resultado do import e o CSV de log e registrar no `EXECUCAO.md`.

## 5-bis. Commit, lint e testes no Zombee

O Zombee é **edição local de repositório** (método, skills, fluxos; o CRM em `C:\dev\Zombee-Plataforma` é sistema/plataforma):
nada de typecheck, lint, teste nem commit antes de terminar a execução completa; commit só quando Gabriel pedir, por
caminhos, depois. Testar o conceito inteiro (o fluxo validado de ponta a ponta, as Functions no conjunto), não pedaço.
No próprio agente, "não commite" vai escrito no prompt de abertura do chat.

## 6. Nunca versionar (além da raiz)

Transcrição bruta de conversa (cliente, grupo de WhatsApp, chat com outra IA) — versiona-se a **lição destilada**
(`_fontes/grok/licoes-dos-chats.md`); linhas das tabelas de telemetria; token, chave, credencial (os exports originais têm token da
Periskope em texto puro: vira `[SLOT: PERISKOPE_TOKEN]`); exports originais do Sim (ficam fora, com telefones); linhas do CSV de log do Sim.

**Dado de cliente vira `[SLOT]`** (nome, CNPJ, preço, créditos, nomes de aba, rótulos de funil, destinos), com o exemplo real citado
como exemplo; **a estrutura é método** ("obrigatórios numa lista separada dos opcionais" é método; "os cinco obrigatórios são…" é caso).

## 7. Branches e sessões no Zombee

- `PLANOS/BRANCH_*.md`: um prompt completo por branch, para colar em sessão separada; `PLANOS/00_indice.md` é o mapa (Branches 2–4
  executadas; 1 deliberadamente não executada; CRM A–F concluídas no `Zombee-Plataforma`; 5 pendente; 6 superada pelas 7–13; 7–14
  skills; 15–26 `API.md`).
- `HISTORICO_EXECUCAO.md` é o índice consolidado na main (sessões 1–4), com os erros de processo que viraram memória.
- Erro de arquitetura já pago: código de um produto novo construído **dentro do repositório de outro** (CRM dentro da Máquina de
  Vendas, duas vezes). Repositório de destino se confirma antes de executar; produto novo = repositório próprio.
- Incidente pago: o app guardou em stash trabalho não commitado ao trocar de branch; restaurado do stash sem `pop`. Conferir o disco
  depois de trocar de branch.
- Higienização de worktree: antes de remover, procurar trabalho não commitado nele e trazê-lo.

## 8. Treinamento de agente com dados do cliente (padrão DOIZ, out/2026)

`test-runs/DOIZ-Treinamento/` (dados) + `test-runs/DOIZ-SDR/` (fluxo). Caso nomeado: fica no `test-runs/` e no Drive, nunca no `METODO/`.

- **Arquivo de continuidade obrigatório** (`RETOMADA.md`): onde parou, casas e links analisados, arquivos modificados, o que falta;
  atualizado **a cada etapa**, antes de pedir confirmação do lote seguinte. `EXECUCAO.md` tem a tabela com todos os IDs.
- Scripts por etapa em `scripts/` (listar, extrair, baixar e validar fotos, folhas de contato 3×3 para ver todas as fotos, resolver
  mapa, contexto geográfico pelo OpenStreetMap, duplicatas por dHash dentro e entre casas, verificar upload por MD5 lendo o banco do
  Drive para computador e só então apagar o temporário). Rodar Python com `-X utf8 -I`.
- **Todas as unidades entram** (234 casas + a 513 que só existia no Instagram); onde não há mídia, **só avisar Gabriel**. Busca
  completa (abrir páginas na íntegra, anúncios de terceiros, posts do Instagram). Fazer só o que falta, só onde falta, sem refazer o
  completo.
- **O conector do Drive não edita texto de doc existente**: ler (`read_file_content`) → criar doc novo com o texto idêntico mudando só
  o necessário (`create_file`, mesmo título, mesma pasta) → mover o antigo para `_versoes-antigas` com título "(versão antiga) …"
  (`update_file`; nunca `trash_file`) → anotar o ID novo. Erro transitório do conector: conferir por `search_files` se entrou antes
  de repetir.
- Conferência final de IDs (702 de 702) antes de dizer que acabou.
- O fluxo SDR (DOIZ-SDR): leitor → estrategista → redator (padrão IOCUS), memória aplicativa e triagem antes do 1.º Agent (padrão Via
  Permuta); índice de casas gerado por script e servido por URL (Function), skill `periskope-api` com envio provado; status de
  validação sempre separado em "validado" e "NÃO validado".
