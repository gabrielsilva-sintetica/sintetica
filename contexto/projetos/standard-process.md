# Standard Process — "Máquina de Softwares" (rituais para agentes)

> Metodologia normativa para qualquer repositório ser executável por vários agentes de IA sem o humano reexplicar o projeto. É o "sistema operacional" de como a Sintetica desenvolve.

## Resumo
- Pasta `Standard_Rituals_v2` = **constituição** + artigos: abertura/fechamento de sessão, regras de execução, efficiency rules (anti-prolixidade), branches segmentadas, higiene de pastas, API/ambiente/infra, Task Packet, papéis de agentes, relatórios, invariantes, ciclo de nascimento de projeto (F0→F3d) e registro de riscos assumidos.
- Nome interno: **Máquina de Softwares** / "Veluna Orquestra · cérebro de desenvolvimento". Gerada em 16/09/2026 a partir do Google Doc "Standard Rituals for Development" + AGENTS.md + padrão operacional diário.
- Não é a Máquina de Vendas nem produto de loja: é o **método**; a Máquina de Vendas é uma superfície que orquestra máquinas de domínio.
- Famílias de arquivo: **Modelo** (aprender formato, nunca executar), **Exemplo Projeto Real** (calibrar profundidade; os exemplos vêm da Áurea) e **Execução** (sem sufixo, obedece).
- Pasta irmã `Standard Ritual 1 (Explained)` guarda a versão anterior com Modelos e Exemplos reais (CRITICAL_DEBUGS, RITUAL_DE_SESSAO, VERSION_COMPARISON etc.).

## Status
- Formalização concluída para a fase 1; "Repositórios Conceituais" (passo 2 — Estoques, Sistema Financeiro, Painel Administrativo, estrutura Next+Rust) escritos como conceitos, **ainda não executados**. Sem git (pasta solta).
- As regras já são **aplicadas na prática** em Áurea (diário, CRITICAL_DEBUGS, ritual de sessão), Veluna (CLAUDE.md, branches isoladas, cadência por lote) e Máquina de Vendas (AGENTS.md com invariantes).

## Negócio e pessoas
- Autor/operador: Gabriel (humano que aprova packets de regra de negócio, legado, DNS, secret de produção e higiene destrutiva).
- Agentes citados: Grok (análise de git, MDs normativos, packets, JSON de fluxo), Claude Desktop/Code (host MCP/IDE que commita), Codex/Antigravity/Copilot (uma frente, uma branch), Periskope + Sim Studio (runtime de fluxo).
- Dois nomes que **nunca se fundem**: **ZomBee** (opera grupo/WhatsApp/Sheets) e **Veluna Orquestra** (opera as IAs que editam o ZomBee).

## Stack e infraestrutura (canônica)
- Rust + cargo (camada nativa), Next.js + npm (web), Supabase, Vercel, GitHub; Docker e InnoSetup só quando o alvo pedir. Rituais rodam **em cima** da stack.

## Estrutura
- `00_INDICE.md` (mapa), `01_METODOLOGIA_RUST*.md`, `02_SESSION_START` + anexos `02.1`–`02.11`, `03_SESSION_END`, `04`–`17`, `fases/F0…F3d`, `conceitos/`, `templates/` (MD de branch, Task Packet, Riscos Assumidos), `02_anexos_exemplos_aurea/`.

## Como funciona
- **Classifique o pedido antes de qualquer ferramenta**: pergunta → responde e para; "leitura" → cinco artefatos em `docs/diario/`; "manda para outra IA" → Task Packet; execução → MD de branch no ato 1; fim de sessão → três relatórios + higiene com pergunta.
- Regras que se repetem nos repositórios: uma frente = uma branch = um agente; não reler o repo inteiro (o MD da branch responde); lint/typecheck no fim do tópico, não a cada arquivo; "faça ou avise" para ações manuais (winget, env da Vercel, DNS); regra só deixa de valer se o humano verbalizar.
- Segurança de secrets é deliberadamente **adiada** para pós-MVP e registrada como Riscos Assumidos (RA-nn), corrigidos um a um depois (ver `RISCOS_ASSUMIDOS.md` da Áurea).

## Conexões com outros projetos da Sintetica
- Fonte das convenções de **todos** os repositórios: AGENTS.md/CLAUDE.md, EXECUCAO_*.md, diário e riscos assumidos (Áurea, Veluna, Veluna-Plataforma, Máquina de Vendas, Zombee-Plataforma).
- Insumo direto para a futura **estrutura agêntica da Sintetica** (este repositório): Task Packet e papéis de agentes viram o contrato entre agentes internos.

## Ativos reutilizáveis
- Templates de MD de branch, Task Packet e Riscos Assumidos; kit diário (padrão operacional, ritual de sessão, version comparison, critical debugs); runbooks de fase F0–F3d (inclui winget, Vercel/Supabase, GitHub).

## Riscos, dívidas e pendências
- Documento de origem é um Google Doc: a cópia local pode divergir; definir qual é a fonte.
- Há três versões de "constituição" circulando (Standard Ritual 1, v2, regras de eficiência de sessão v1/v1.1 na Áurea) — consolidar.
- Passo 2 (repositórios conceituais) não executado; "Rust" aparece como stack canônica mas os produtos atuais são Next.js/TypeScript (não há código Rust nos repositórios lidos até agora).

## Onde ler mais
- `C:\dev\Standard Process\Standard_Rituals_v2\00_INDICE.md`, `01_METODOLOGIA_RUST_RESUMO.md`, `12_PAPEL_DOS_AGENTES.md`, `14_INVARIANTES.md`
