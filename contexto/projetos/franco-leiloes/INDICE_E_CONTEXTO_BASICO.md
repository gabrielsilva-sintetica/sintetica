# INDICE_E_CONTEXTO_BASICO.md — Franco Leilões: por onde começar e onde está cada coisa

```
Projeto:        franco-leiloes   (painel.projects.slug; kind = client; cliente active)
Atualizado em:  2026-11-09 (noite)
Atualizado por: coordenador do estudo (Claude), a pedido do Gabriel
Para quem é:    o painel A2A e qualquer agente que leia este projeto sem ter participado do estudo
Este arquivo:   índice + contexto mínimo + mapa de "onde cada coisa nova entra". Não repete o detalhe: aponta para ele.
Fonte da verdade: este arquivo no Git (gabrielsilva-sintetica/franco-leiloes-estudo, pasta docs/_painel/franco-leiloes/); o espelho do painel fica em contexto/projetos/franco-leiloes/ do repositório gabrielsilva-sintetica/sintetica.
```

> **FASE DO PROJETO: ESTUDO e BENCHMARKING (pré-proposta).** Tudo o que existe é estudo do sistema da Franco, benchmark de concorrentes e o que deriva deles (plano executivo, protótipo, laboratório). Proposta, contrato, valor, escopo e tarefas comerciais ainda não existem: o Gabriel traz aos poucos (`PROPOSTA_E_ESCOPO.md`). **O índice detalhado, arquivo por arquivo, está em `indice/00_LEIA_PRIMEIRO_INDICE.md`** (partes `I01` a `I08`; formato `indice` do painel; mapa de campos do painel: seção 2 dele).

## 1. Como ler (3 camadas, da mais barata à mais cara)
| Camada | O que é | Quando ler |
|---|---|---|
| **A. Os 2 MDs base** (`contexto-da-empresa.md`, `contexto-do-projeto.md`, ≤ 12 KB cada) | Quem é a empresa, o que fazemos, em que ponto está, decisões, ponteiros | **Sempre** (o painel anexa os dois a todo pedido) |
| **B. Este índice** (curto) e o **índice detalhado** `indice/` (8 partes, ~530 linhas, 1 por arquivo) | Mapa, glossário, onde entram os briefings, marcas de certeza; no detalhado: do que trata cada arquivo, entidades, por que importa | Quando o pedido tocar o projeto e o agente precisar achar o arquivo certo |
| **C. O repositório do estudo** (`docs/…`) | O conteúdo: ~430 arquivos por tópico | Só o arquivo que o ponteiro indicar (arquivo e seção) |

**Se o agente só puder ler um arquivo além dos 2 base: `docs/PENDENCIAS_ABERTAS.md`** (o que está aberto e o que perguntar ao Gabriel). **Para retomar o trabalho: `docs/CONTINUIDADE_GERAL.md`.**
Disco e Git valem mais que o relato de qualquer sessão. Onde algo não consta em fonte, o texto diz **"a confirmar"**.

## 2. Contexto mínimo (leia isto se não ler mais nada)
- **Quem:** Franco Leilões, leiloeira de Belo Horizonte/MG (leilões judiciais do TJMG, extrajudiciais de bancos como Caixa e Inter, e particulares; 1ª e 2ª praça). Roda na plataforma white-label da **Degrau Publicidade** (ASP.NET Core, jQuery, SignalR, atrás da Cloudflare). A Franco **não é dona do código**; a relação Franco × Degrau é a confirmar.
- **O que a Sintetica faz:** estudo **passivo** do sistema (funcional, mercado/jurídico/fiscal, engenharia reversa), benchmark de concorrentes (Leilão Imóvel, Portal Zuk, Mega Leilões), protótipo de redesign (método Distilla), **laboratório** de recriação (repositório `leilao-lab`) e **plano executivo do ecossistema** (trilhas A, B e C).
- **Objetivo do Gabriel:** conhecer a fundo o sistema para construir depois um ecossistema em torno da Franco. Objetivo declarado pela **Franco**: **a confirmar**; a reunião foi em 09/11/2026 e o **briefing ainda não foi gravado**.
- **Onde estamos (09/11/2026):** tópicos 1 a 3 documentados (M01–M13); benchmark e síntese feitos; plano executivo v1 vigente (v1.1 espera o briefing); laboratório **congelado**; processo da Sintetica implantado; cadastro no painel (tabelas) **ainda não executado** (CD-09).
- **Regras invioláveis (Gabriel, 09/11/2026):** nunca dar lance, pedir habilitação, aceitar termos, enviar proposta, agendar visita, enviar mensagem ou alterar cadastro em nome do usuário sem pedido explícito dele no chat; engenharia reversa **só passiva** (sem intrusão, fuzzing, carga ou burla de bot-detection); não reproduzir dados pessoais do usuário nem de licitantes; **segredos: só nomes** em repositório e MD, valores no cofre do painel e na Vercel; o que for publicado na web é privado, protegido e com marca neutra. Texto completo: `docs/_processo/01_REGRAS_DE_EXECUCAO.md`.

## 3. Mapa: pergunta → arquivo exato (pasta do estudo `C:\dev\franco_leiloes`)
| Se a pergunta é… | Abra |
|---|---|
| O que está aberto / o que perguntar ao Gabriel? | `docs/PENDENCIAS_ABERTAS.md` (§1 = as 11 perguntas) |
| Estado geral, decisões, IDs das sessões, como retomar | `docs/CONTINUIDADE_GERAL.md` |
| Prompts para recriar o chat de controle e os 4 tópicos | `docs/PROMPTS_DE_CONTINUIDADE.md` |
| Como o sistema da Franco funciona (por módulo, por tela, por botão) | `docs/01_funcional/` (`00_indice.md`, `M01`–`M11`, `catalogo_telas_e_botoes/`) |
| Regras de negócio, direito, tributos, LGPD, geração de valor | `docs/02_mercado_juridico/` (`M01`–`M13`, `regras_de_negocio/R01–R11`, `D01–D09`, `INVARIANTES.md`, `CONTRADICOES.md`) |
| Endpoints, modelo de dados, como o lance e o relógio funcionam por baixo | `docs/03_engenharia_reversa/` (`00a_catalogo_api.md` ~79 endpoints, `00b_modelo_de_dados.md`, `logica_plataformas/`) |
| Concorrentes, o que adotar e evitar, plano de engenharia reversa | `docs/04_benchmark_concorrentes/` (`99_sintese_o_que_aprender.md`, `logica_plataformas/P01` e `P02`) |
| Protótipo de redesign | `docs/05_redesign_distilla/CONTINUIDADE.md` e `prototipo_distilla/` |
| Plano executivo (trilhas A/B/C, ondas, estimativas) | `docs/06_plano_executivo/01_plano_executivo_ecossistema_v1.md` |
| Acessos pendentes (blocos A–F) | `docs/00_pendencias_acesso.md` |
| O que está quebrado ou arriscado | `docs/diario/CRITICAL_DEBUGS.md`, `docs/diario/RISCOS_ASSUMIDOS.md` |
| O que foi decidido e quando | `docs/diario/VERSION_COMPARISON_DAILY.md` |
| O que cada sessão aprendeu | `docs/memorias/` (`README.md` é o índice) |
| Processo (regras R1–R13, rituais de abertura e fechamento) | `docs/_processo/00_INDICE.md`, `04_RITUAL_DE_SESSAO.md`; fonte em `docs/_processo/referencia_sintetica/` |
| Proposta comercial, forma de trabalho, objetivos, tarefas (esqueleto; cadastro em espera até preencher) | `docs/_painel/franco-leiloes/PROPOSTA_E_ESCOPO.md` |
| Comandos do painel (cadastro e espelho) | `docs/_painel/franco-leiloes/COMANDOS_DO_PAINEL.md` |
| Material bruto capturado (HTML, JS, imagens) | `_material_bruto/` (inclui JS de terceiros: manter ou tirar é a pergunta 6 das pendências) |
| Laboratório (código, ambiente, estado) | repositório `leilao-lab`, local `C:\dev\leilao_lab`: `docs/RETOMADA.md`, `LAB_LOG.md`, `RASTREABILIDADE.md`, `COBERTURA.md`, `ENV_E_CHAVES.md` (só nomes), `ambiente/MUDANCAS_INFRA.md` |

**Repositórios (privados, conta `gabrielsilva-sintetica`):** estudo `franco-leiloes-estudo` (branch `main`); laboratório `leilao-lab` (branch `main`); espelho no painel: `sintetica`, pasta `contexto/projetos/franco-leiloes/`. O hash vigente está em `git log`, não neste arquivo.

## 4. Glossário mínimo
| Termo | Significa |
|---|---|
| 1ª / 2ª praça | Duas rodadas do mesmo bem; na 2ª o lance mínimo cai (mediana de 24% de desconto no que observamos) |
| Lote / comitente | Bem em leilão / quem vende (banco, juízo, particular) |
| Soft close | Extensão do relógio quando entra lance perto do fim; **no laboratório é hipótese** (CD-01), só uma observação ao vivo confirma |
| T1–T4 | Os quatro tópicos (sessões de IA): Funcional, Mercado e Jurídico, Engenharia Reversa, Benchmark + Laboratório |
| M01–M13 | Módulos do sistema (cada tópico tem a sua numeração em `Mxx_*.md`) |
| RQ- / RB- / RC- / LAB- | Requisito (T2) / regra de negócio (T2) / requisito de recriação (T3) / item de backlog do laboratório (T4) |
| CD- / RA- | Critical Debug (problema aberto) / Risco Assumido, em `docs/diario/` |
| E1–E4 | Observações ao vivo de encerramentos de leilão pelo Tópico 1: **suspensas** por ordem do Gabriel (09/11/2026) |
| N0–N4 | Níveis de acesso aos concorrentes (P01): N0 leitura pública; N1 conta sem documentos; N2 enviar documentos próprios; N3 habilitar-se sem lance; N4 lance, pagamento ou proposta (**ninguém**, por padrão) |
| Captura A / B | A: o Gabriel exporta HTML/HAR; B: Claude in Chrome no Chrome dele, com ele presente, só leitura |
| Distilla | Método de redesign visual usado no protótipo |
| Trilha A / B / C | A: camada de experiência sobre a plataforma atual (exige acordo Franco/Degrau); B: plataforma própria + laboratório; C: produtos de ecossistema. Escolha A × B é do Gabriel |

## 5. Como interpretar as marcas de certeza
- **"a confirmar"** (MDs base): não consta em fonte; diz quem confirma. **Nunca preencha com suposição.**
- **`[verificar]`** (Tópico 2): afirmação jurídica, fiscal ou de privacidade ainda não confirmada em fonte primária. Há centenas. O Tópico 2 é **pesquisa de produto, não parecer** (nada validado por advogado, contador ou DPO).
- **`[Não verificável]`** (Tópico 4): depende de conta ou área logada que o estudo não tem.
- **"não testei"**: o texto afirma só o que foi visto ou medido; o resto é hipótese (ordem do Gabriel: "Para de pressupor").
- **Rodada de 09/11/2026 de `logica_plataformas/`** (Tópicos 1 a 4): escrita por agentes em uma passada, **sem revisão linha a linha**; tratar como rascunho robusto, não como verdade validada.
- **Números públicos** (4.859 lotes, ~R$ 240 mi em lances vencedores, comissão de 5%, etc.): vêm de dados abertos do site em 08/11/2026; não são dados internos da Franco.

## 6. Onde cada coisa nova entra (mapa de atualização)
Quando chegar… atualize, nesta ordem (quem atualiza: o coordenador, no fechamento da rodada):
| Chegou | Gravar em | Atualizar | Avisar |
|---|---|---|---|
| **Briefing da reunião com a Franco** | `_material_bruto/reuniao_franco/` (sem dados pessoais soltos) | `contexto-da-empresa.md` §3 e §6; `docs/00_pendencias_acesso.md` bloco D (D1, D3, D6, D7); cruzar com `docs/02_mercado_juridico/M13` §10.3 (38 perguntas); `docs/06_plano_executivo/` (v1.1) | os 4 tópicos |
| Resposta de uma pendência | `docs/diario/VERSION_COMPARISON_DAILY.md` | tirar o item de `docs/PENDENCIAS_ABERTAS.md`; `contexto-do-projeto.md` §4 e §5 | a sessão afetada, com as palavras do Gabriel |
| Conta de teste da Franco liberada | `docs/01_funcional/CONTINUIDADE.md` (evidência) | `docs/00_pendencias_acesso.md` (só `[x]` com evidência) | Tópico 1 |
| Contratação, valor, decisão A × B, orçamento | `docs/diario/VERSION_COMPARISON_DAILY.md` | `contexto-da-empresa.md` §2 e §6; `contexto-do-projeto.md` §5; `docs/06_plano_executivo/` | todos |
| Nova rodada de um tópico | `CONTINUIDADE.md` da pasta do tópico | `contexto-do-projeto.md` §4; `docs/CONTINUIDADE_GERAL.md`; inventário §14 (`python docs\_ferramentas\inventario.py`) | coordenador |
| Mudança no laboratório | `C:\dev\leilao_lab\docs\LAB_LOG.md` e `RETOMADA.md` | `contexto-do-projeto.md` §4 | coordenador |
| Cadastro no painel executado | `docs/diario/CRITICAL_DEBUGS.md` (fechar o CD-09) | `docs/_painel/franco-leiloes/COMANDOS_DO_PAINEL.md` (trocar "NÃO EXECUTADO") | Gabriel |

**Depois de qualquer atualização, reenviar o espelho** (comandos prontos em `COMANDOS_DO_PAINEL.md` §2; este índice entra na mesma lista) e conferir os remotos. **Limite de tamanho:** cada MD base ≤ 12 KB; o excedente vira ponteiro, nunca texto novo dentro dos dois.

## 7. O que o painel não deve fazer com este projeto
- Não pedir nem guardar **valores** de segredo (`DATABASE_URL`, `LAB_SESSION_SECRET`, `LAB_AUDIT_SALT`, login da conta de teste): só os nomes existem nos repositórios.
- Não reproduzir dados pessoais do usuário nem de licitantes (os apelidos nas capturas são anonimizados).
- Não agir no site da Franco nem nos dos concorrentes (nem lance, nem habilitação, nem cadastro) sem pedido explícito do Gabriel no chat; só a sessão do Tópico 1 usa o navegador embutido logado.
- Não publicar nada com nome, logotipo ou fotos da Franco (referência só local; laboratório e web com marca neutra).
- Não contar custo novo (domínio, banco pago) sem perguntar. O laboratório roda **provisoriamente** no projeto Supabase `sintetica-painel` (CD-02).

## 8. Armadilhas ao ler
- **Duas contagens de "regras"** do Tópico 2 (R01–R11 e D01–D09): são contagens do próprio tópico, não conferidas; o `contexto-do-projeto.md` e as pendências citam a mesma origem.
- **Pastas com o mesmo nome em tópicos diferentes** (`logica_plataformas/` existe em 01, 02, 03 e 04): confira o prefixo da pasta.
- **`CONTINUIDADE.md`** é o MD de execução de cada pasta (bloco RETOMADA no topo); os `_arquivo_*` ao lado são versões antigas, **não usar**.
- **Estado do Git muda**: este índice não guarda hashes; rode `git log` nos dois repositórios.
- **Cadastro no painel**: este índice e os 2 MDs existem no Git e no espelho do repositório `sintetica`, mas as **tabelas** `painel.projects` e `painel.clients` só passam a refletir o projeto depois que os comandos de `COMANDOS_DO_PAINEL.md` forem executados (CD-09).

## 9. Arquivos e conexões (R3)
Pasta `docs/_painel/franco-leiloes/`: `README.md` (índice da pasta), `contexto-da-empresa.md`, `contexto-do-projeto.md`, `COMANDOS_DO_PAINEL.md`, **este arquivo**. Conecta com: `docs/CONTINUIDADE_GERAL.md`, `docs/PENDENCIAS_ABERTAS.md`, `docs/_processo/04_RITUAL_DE_SESSAO.md` (§4, passo 10), repositórios `franco-leiloes-estudo`, `leilao-lab` e `sintetica`.
