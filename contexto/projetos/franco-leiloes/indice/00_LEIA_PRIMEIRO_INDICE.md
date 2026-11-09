# 00_LEIA_PRIMEIRO_INDICE.md — Índice detalhado do projeto franco-leiloes (para o painel A2A)

```
Projeto:        franco-leiloes   (painel.projects.slug; kind = client; cliente active)
Gerado em:      2026-11-09, por docs/_ferramentas/indice_detalhado.py (regenerar a cada fechamento de rodada)
Formato:        'indice' do processo/11 da Sintetica: id, localização exata, do que trata, entidades e palavras-chave, por que importa, tamanho; depois ordem de leitura, o que não vale ler e lacunas
Lê antes:       docs/_painel/franco-leiloes/contexto-da-empresa.md e contexto-do-projeto.md (os 2 MDs base) e INDICE_E_CONTEXTO_BASICO.md
```

## 1. A FASE DO PROJETO É "ESTUDO e BENCHMARKING"
Tudo o que existe hoje neste projeto é **estudo** do sistema da Franco Leilões (funcional, mercado/jurídico/fiscal, engenharia reversa passiva) e **benchmarking** de concorrentes (Leilão Imóvel, Portal Zuk, Mega Leilões), mais o que deriva deles (plano executivo v1, protótipo de redesign Distilla, laboratório de recriação em teste).
- **Não há** proposta comercial, contrato, escopo fechado, valor nem tarefas comerciais registradas: tudo isso é **"a confirmar"** e o Gabriel trará aos poucos (ver `docs/_painel/franco-leiloes/PROPOSTA_E_ESCOPO.md`).
- Nada aqui é parecer jurídico, tributário ou de privacidade, nem estimativa validada (±33%).
- O cliente está `active` no painel por decisão do Gabriel (09/11/2026); o negócio no CRM e o ticket ainda não existem.

## 2. Como o painel deve usar (mapa para o jeito que o painel funciona)
| Campo / mecanismo do painel | De onde vem neste projeto |
|---|---|
| `painel.clients.summary` / `segment` | `contexto-da-empresa.md` §1 (segmento: leilões judiciais e extrajudiciais, Belo Horizonte/MG) |
| `painel.clients.context_md` (andamento consolidado) | `contexto-do-projeto.md` §4 "Em que ponto está" + `docs/CONTINUIDADE_GERAL.md` |
| `painel.clients.scope_md` (o que fazemos ou vamos fazer) | `PROPOSTA_E_ESCOPO.md` §2 (o que já fazemos: estudo, benchmark, redesign, laboratório, plano) e §4; **escopo comercial a confirmar** |
| `painel.clients.research_md` (pesquisa sobre a empresa) | **As partes I01–I04 deste índice** (estudo e benchmarking): pesquisa sobre a Franco e o mercado, com rótulos de certeza |
| Atividades do cliente (`a2a cliente atividade`, tipos `research`, `repo`, `note`) | Um por parte I01–I08, com `--chave` estável (comandos prontos em `COMANDOS_DO_PAINEL.md`) |
| Projeto `kind=client`, mesmo slug do cliente | `franco-leiloes` |
| Demandas e tarefas (status `done` para o que já foi feito) | `COMANDOS_DO_PAINEL.md` §3 (demandas "Estudo…" e "Benchmarking…" concluídas; abertas = as de `PENDENCIAS_ABERTAS.md`) |
| CRM (negócio, ticket, próxima ação) | **vazio até o Gabriel passar os dados**; fechar negócio como ganho promove o cliente a `active` (já é `active`) |
| Leitura por agente (`repo-md`, pacote `indice`) | Os 2 MDs base entram sempre; **este índice e as partes entram por caminho** quando a pergunta tocar o projeto |
| Rotina `clientes-diario` do Vega (lê Drive e repositórios do cliente) | Repositório do estudo: `docs/_painel/franco-leiloes/` é a porta de entrada |

## 3. Partes do índice
| Parte | Arquivo | Natureza | Itens | KB |
|---|---|---|---:|---:|
| I01 | `I01_funcional.md` | ESTUDO | 59 | 2641 |
| I02 | `I02_mercado_juridico.md` | ESTUDO | 55 | 2966 |
| I03 | `I03_engenharia_reversa.md` | ESTUDO | 36 | 3064 |
| I04 | `I04_benchmark.md` | BENCHMARKING | 31 | 1515 |
| I05 | `I05_distilla_e_plano.md` | ESTUDO (derivado) | 6 | 43 |
| I06 | `I06_processo_diario_memorias_painel.md` | PROCESSO | 134 | 779 |
| I07 | `I07_material_bruto_e_prototipo.md` | BRUTO / ESTUDO (derivado) | 140 | 11033 |
| I08 | `I08_laboratorio.md` | ESTUDO (derivado) | 158 | 0 |

IDs: `I0x-NNN` (parte + ordem alfabética do caminho). **Natureza:** ESTUDO, BENCHMARKING, ESTUDO (derivado), PROCESSO, BRUTO.

## 4. Ordem de leitura recomendada
1. `docs/PENDENCIAS_ABERTAS.md` e `docs/CONTINUIDADE_GERAL.md` (estado e o que falta).
2. **Entender o sistema:** I01 (`00_indice.md`, `00b_panorama_operacional.md`, `00c_jornadas_e_telas.md`, depois M01–M11 conforme a dúvida).
3. **Entender por baixo:** I03 (`00a_catalogo_api.md`, `00b_modelo_de_dados.md`, `logica_plataformas/`).
4. **Entender regras e riscos:** I02 (`M13` primeiro; depois `R01–R11`, `D01–D09`, `INVARIANTES`, `CONTRADICOES`; lembrar: nada validado por profissional).
5. **Entender o mercado e o que está ruim nos outros:** I04 (`99_sintese_o_que_aprender.md`, depois `C1`, `C2`, `C3`, `logica_plataformas/L01–L17`, `P01`, `P02`).
6. **O que decidir e construir:** I05 (`06_plano_executivo/01_plano_executivo_ecossistema_v1.md`, protótipo Distilla), I08 (laboratório).

## 5. O que não vale ler (a menos que a pergunta exija)
- `_material_bruto/` (I07): evidência bruta (HTML/JS minificados); consulte só para checar uma afirmação, indo pelo caminho citado nos MDs.
- `docs/_processo/referencia_sintetica/`: cópia do processo da Sintetica (a fonte está no repositório `sintetica`).
- Arquivos `_arquivo_*` (versões antigas de CONTINUIDADE/PROMPTS): **não usar**.
- JS de terceiros em `_material_bruto/concorrentes_js/`: código de concorrentes; não copiar nem reproduzir.

## 6. Rótulos de certeza (como ler cada afirmação)
`[Obs]` visto em página, código ou cabeçalho · `[Obs-busca]` visto só em resumo de busca (segunda mão) · `[Inf]` dedução · `[n.v.]` e `[Não verificável]` depende de login, lance ou JavaScript que o estudo não tem · `[verificar]` jurídico/fiscal/privacidade sem fonte primária confirmada · **"a confirmar"** não consta em fonte · **"não testei"** sem teste real. Disco e Git valem mais que o relato de uma sessão.

## 7. Lacunas conhecidas (o estudo não tem)
Proposta, contrato, valor, escopo fechado e objetivos declarados pela Franco; briefing da reunião de 09/11/2026; conta de teste da Franco liberada (hoje "Usuário não liberado"); contas nível 1 nos concorrentes; observação ao vivo de encerramentos (E1–E4, suspensa); validação profissional; área logada dos concorrentes; Superbid/SOLD (exportações). Detalhe e dono de cada uma: `docs/PENDENCIAS_ABERTAS.md`.

## 8. Como regenerar
```bash
python docs/_ferramentas/indice_detalhado.py
```
Lê o Git dos dois repositórios (`C:\dev\franco_leiloes` e `C:\dev\leilao_lab`; passe outro caminho do laboratório como argumento) e reescreve esta pasta. As colunas "Do que trata" e "Entidades" são extraídas dos arquivos; "Por que importa" vem das regras do próprio script (revisar quando entrarem tipos de arquivo novos). Depois de regenerar: reenviar o espelho (`COMANDOS_DO_PAINEL.md` §2).
