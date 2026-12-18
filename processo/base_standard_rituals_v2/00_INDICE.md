# Máquina de Softwares — Índice normativo

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

```
Projeto:     Máquina de Softwares (Veluna Orquestra · cérebro de desenvolvimento)
Família:     Execução (arquivo sem sufixo — vale como instrução)
Gerado em:   16/09/2026
Fonte:       Google Doc "Standard Rituals for Development"
             https://docs.google.com/document/d/1BkdEd3bPjNCQ8BdKMAIKvxWFpH6UCdsrpU9f7L2_1yU
             + AGENTS.md + Padrão Operacional Diário (formato) + Efficiency Rules verbalizadas
Fase:        Formalização da metodologia. Repositórios Conceituais = passo 2.
Não é:       Máquina de Vendas · produto de loja · Track n Field · Via Permuta · Áurea Custódia
```

> Este índice é o mapa. O arquivo `01_METODOLOGIA_RUST.md` é a constituição
> (Rust = linguagem + stack canônica; rituais em cima, não no lugar).
> Os demais arquivos são artigos da constituição. Um agente que entre no meio
> de uma sessão lê este índice, lê o 01, e só então abre o artigo da tarefa.

---

## 0. O que esta pasta é

A **Máquina de Softwares** não é um painel e não é um produto. É o sistema operacional
que torna qualquer repositório executável por vários agentes sem o humano reexplicar
o projeto.

O Google Doc de origem tem quatro blocos. Esta pasta os decompõe até virarem regra
operável, com critério de pronto e anti-padrões.

| Bloco no Doc | Arquivo aqui |
|---|---|
| Session Start | `02_SESSION_START.md` |
| Session End | `03_SESSION_END.md` + `13_RELATORIOS.md` + `08_HIGIENE_DE_PASTAS.md` |
| Regras de Execução | `04_REGRAS_DE_EXECUCAO.md` + `09_ORGANIZACAO_DE_REPOSITORIO.md` + `10_API_AMBIENTE_E_INFRA.md` |
| Efficiency Rules | `05_EFFICIENCY_RULES.md` + `06_BRANCH_E_SEGMENTACAO.md` + `07_MD_DE_EXECUCAO_DE_BRANCH.md` |

Peças que o Doc pressupõe e o cérebro já usa:

| Peça | Arquivo aqui |
|---|---|
| Constituição / porquê | `01_METODOLOGIA_RUST.md` e `01_METODOLOGIA_RUST_RESUMO.md` |
| Unidade de troca | `11_TASK_PACKET.md` |
| Quem faz o quê | `12_PAPEL_DOS_AGENTES.md` |
| O que nunca se quebra | `14_INVARIANTES.md` |
| Passo 2 (ainda não executar repos) | `15_REPOSITORIOS_CONCEITUAIS.md` + `conceitos/` |
| Cronologia de qualquer projeto | `16_CICLO_DE_NASCIMENTO.md` |
| Segurança adiada | `17_RISCOS_ASSUMIDOS.md` |

---

## 1. Ordem de leitura obrigatória

### Agente novo no cérebro (primeira vez neste projeto)

1. Este índice
2. `01_METODOLOGIA_RUST.md`
3. `14_INVARIANTES.md`
4. `12_PAPEL_DOS_AGENTES.md`
5. O artigo da tarefa pedida

### Agente que vai **executar** código num repositório de produto

1. Task Packet da sessão (`11_TASK_PACKET.md` descreve o formato)
2. MD de execução da branch, se já existir
3. Relatório de Session End da sessão anterior daquela branch
4. Somente os arquivos listados no campo `touch` / `ler` do packet
5. **Não** abrir o repositório inteiro. **Não** rodar as seis passagens de leitura.

### Agente que vai fazer **leitura diária** (GIT ANALYSIS)

1. `02_SESSION_START.md` (tipo L)
2. Anexos `02.1` → `02.11` na ordem do próprio 02
3. Gerar os cinco artefatos em `docs/diario/` do projeto-alvo
4. Exemplos da Áurea só em `02_anexos_exemplos_aurea/` — não executar
5. Não alterar código de produto durante a leitura

### Humano que pediu uma pergunta pontual

O agente responde a pergunta. Para. Não abre ritual, não compara versão, não lint.

---

## 2. Famílias de arquivo — regra que já valia e continua valendo

| Família | Sufixo | O que a IA faz |
|---|---|---|
| Modelo | `X - Modelo.md` | Lê para aprender formato. Nunca executa. |
| Exemplo Projeto Real | `X - Exemplo Projeto Real.md` | Lê para calibrar profundidade. Nunca executa. Os exemplos vêm da Áurea e **não se aplicam a outro domínio**. |
| Execução | `X.md` sem sufixo | Obedece. |

Esta pasta inteira é família **Execução**, porque formaliza o método da Máquina de Softwares.
Os Modelos/Exemplos que já existem na raiz de `artifacts/` continuam sendo calibradores
do formato dos cinco artefatos diários. Não misturar.

---

## 3. Relação com a Máquina de Vendas

A Máquina de Vendas é uma **superfície** (três telas no PoC) que orquestra máquinas de
domínio. A Máquina de Softwares é o **método** com que qualquer uma dessas máquinas —
e qualquer repo futuro — é desenvolvida.

Não fundir. Não copiar invariantes de Track n Field, Via Permuta ou Áurea para um
repositório conceitual só porque o formato do MD é o mesmo.

Dois nomes que nunca se fundem:

- **ZomBee** opera grupo / WhatsApp / Sheets.
- **Veluna Orquestra** opera as IAs que editam o ZomBee e despacham packets.

---

## 4. Como uma regra desta pasta deixa de valer

Só de um jeito: o humano **verbaliza diretamente** que, nesta sessão ou neste packet,
aquela regra específica não se aplica.

Silêncio, pressa, "seja esperto", "você decide" e "use o melhor julgamento" **não**
suspendem regra. Na dúvida, a regra vale e o agente pergunta antes de quebrar.

---

## 5. Inventário dos arquivos

| Arquivo | Função |
|---|---|
| `00_INDICE.md` | Este mapa |
| `01_METODOLOGIA_RUST.md` | Constituição. Stack canônica (Rust, Next.js, Supabase, Vercel, GitHub, npm, Docker/InnoSetup) + rituais |
| `01_METODOLOGIA_RUST_RESUMO.md` | Folha que só manda |
| `02_SESSION_START.md` | Abertura P/E/L/N + mapa dos anexos 02.1–02.11 |
| `02.1` … `02.11_*.md` | Kit diário (Padrão, Explicação, Método, Ritual, Leitura, VC, CD, Primeiras Ações) |
| `02_anexos_exemplos_aurea/` | Exemplos Áurea — calibrar, nunca executar |
| `03_SESSION_END.md` | Fechamento, relatórios, higiene |
| `04_REGRAS_DE_EXECUCAO.md` | Organização, API, backend, env, DNS, "faça ou avise" |
| `05_EFFICIENCY_RULES.md` | Anti-prolixidade. O artigo mais caro de ignorar |
| `06_BRANCH_E_SEGMENTACAO.md` | Uma frente, uma branch, um agente |
| `07_MD_DE_EXECUCAO_DE_BRANCH.md` | O diário vivo da branch. Formato obrigatório |
| `08_HIGIENE_DE_PASTAS.md` | Merge → pergunta → limpa |
| `09_ORGANIZACAO_DE_REPOSITORIO.md` | Árvore, MD por pasta, isolamento de feature |
| `10_API_AMBIENTE_E_INFRA.md` | Env tables, chaves, DNS, cloud |
| `11_TASK_PACKET.md` | Unidade de troca entre IAs |
| `12_PAPEL_DOS_AGENTES.md` | Grok / Claude / Codex / humano |
| `13_RELATORIOS.md` | Os três relatórios de Session End |
| `14_INVARIANTES.md` | Lista curta do que não se discute |
| `15_REPOSITORIOS_CONCEITUAIS.md` | Passo 2. Ainda não clonar nem commitar produto |
| `16_CICLO_DE_NASCIMENTO.md` | Cronologia F0→F3d de qualquer projeto + quem executa + Perfil |
| `17_RISCOS_ASSUMIDOS.md` | Riscos de segurança aceitos no início; corrigir um a um depois |
| `fases/F0_OBJETIVOS.md` | Runbook F0 |
| `fases/F1_FEATURES_E_PERFIL.md` | Runbook F1 + campos do Perfil |
| `fases/F2_POC_HTML.md` | Runbook F2 |
| `fases/F3A_ARVORE_GITHUB.md` | F3a: Next 16, cargo workspace, `gh repo create` |
| `fases/F3B_VERCEL_SUPABASE.md` | F3b: dashboard/CLI 2026, API Keys novas, env Config/Secret |
| `fases/F3C_REPOS_PUBLICOS.md` | F3c: busca e recorte |
| `fases/F3D_BOOTSTRAP_LOCAL.md` | F3d: winget IDs, extensões, `npm run dev` |
| `conceitos/CONCEITO_ORGANIZACAO_DE_ESTOQUES.md` | Conceito de domínio |
| `conceitos/CONCEITO_SISTEMA_FINANCEIRO.md` | Conceito de domínio |
| `conceitos/CONCEITO_PAINEL_ADMINISTRATIVO.md` | Conceito de domínio |
| `conceitos/CONCEITO_ESTRUTURA_NEXTJS_RUST.md` | Árvore Next.js + crate Rust + npm + onde entram Docker/InnoSetup |
| `templates/MD_EXECUCAO_BRANCH.md` | Casca vazia para copiar no início da branch |
| `templates/TASK_PACKET.md` | Casca vazia de packet |
| `templates/RISCOS_ASSUMIDOS.md` | Casca do registro RA no repo de produto |

---

## 6. Critério de pronto desta formalização

Esta pasta está pronta quando outra IA, sem conversa prévia, consegue:

1. Dizer o que é Session Start versus Session End.
2. Recusar reler o repositório se o MD da branch já responde.
3. Recusar lint/typecheck a cada arquivo escrito.
4. Recusar branch de "revisar e melhorar" no meio das branches de entrega.
5. Escrever um MD de execução no primeiro ato da branch.
6. Avisar o humano e parar quando a próxima ação for winget, variável de Vercel, DNS ou qualquer manual não-crítico.
7. Não perguntar o que é ZomBee, Veluna, Áurea, Track n Field ou Via Permuta no contexto desta máquina.
