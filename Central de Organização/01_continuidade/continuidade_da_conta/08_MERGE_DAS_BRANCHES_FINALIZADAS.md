# Merge das branches de treino finalizadas (Prompt-Lens) — worktree separada, 15/10/2026

```
o que é:     o resumo do merge em curso, para outro agente ou outra conta continuar. A fonte viva é o MD executivo dentro da worktree:
             C:/dev/VELUNA-merge/agents/prompt-lens/TREINO_PL4.0/_treino/EXECUCAO_MERGE_15-10.md  (preenchido a cada branch)
onde:        worktree C:/dev/VELUNA-merge · branch git merge/prompt-lens-finalizadas · base f7446842
             (NUNCA no checkout compartilhado C:/dev/VELUNA; NUNCA na main sem a palavra do Gabriel; sem push até ele pedir)
atualizado:  15/10/2026 ≈ 23h, depois do merge da L8_RESTANTE (`d17a0ead`) e dos conclusivos (`f1ad7492`)
```


## Fechamento de 18/10/2026 (LEIA PRIMEIRO)

- **Tudo está na `main` do GitHub** (`8e9d604c`, enviada em 19/10/2026 com a palavra do Gabriel; checada localmente em `C:/dev/VELUNA-wt-main`).
- A worktree `C:/dev/VELUNA-merge` e as 9 `C:/dev/VELUNA-b-*` foram **removidas** (branches mantidas no Git; nada se perdeu: os registros dos agentes B estão em `_treino/historico/<branch>/agente_B/`).
- Entraram também: a linhagem B (lote2-branchB, lote3, lote6) e o B8, pela ponta, com 3 vias; a `main` de 13/10 (Finder, Zombee); os 3 últimos commits da L16G; as edições sem commit do checkout compartilhado.
- A árvore foi reorganizada: `03_video/estilos/` e `02_still/` em pastas por classe da Tipologia; registros de `_treino/` em `registros_de_merge/`, `leituras_de_ciclo/`, `links_recebidos/`. Registro e de/para: `_treino/registros_de_merge/REORGANIZACAO_18-10-2026.md`.
- **Porta de entrada para usar o método num pedido:** `PL_4.0_Applications/00_bases/Do_pedido_a_entrega.md`. Teste: `test-runs/Teste_mapa_de_entrada_18-10-2026/`.
- Esperam decisão do Gabriel: push; o checkout compartilhado `C:/dev/VELUNA` ainda na `prompt-lens/lote2-branchA`; as `media/` dos test-runs; os soltos da raiz (`.agents/`, `N17a11`, `X1a08`, `meta-ads-library_P2…`); corrigir o prompt-padrão de 20 folhas.

## 1. Por que existe

Gabriel (15/10/2026) pediu: terminada a escrita das folhas da regra n = 1, **mesclar numa worktree separada** todas as branches de treino que
já terminaram e ainda não foram mescladas, com reorganização de pastas, arquivos novos e melhoria máxima do método; depois, **arquivos
conclusivos** para mesclar as que ainda estão terminando, **só quando ele avisar**; e a main recebe tudo no fim, quando todas terminarem.

## 2. Estado (conferir no Git da worktree antes de confiar: `git -C C:/dev/VELUNA-merge log --oneline -10`)

| branch | merge | commit |
|---|---|---|
| L12 | mesclada | `0ad0e7a5` |
| L14 | mesclada | `96b6127d` |
| L11 | mesclada | `35d12fcb` |
| L9 | mesclada | `9755e124` (defeito de recitação pego antes do commit e desfeito; regra no §3 do executivo) |
| L8_RESTANTE | mesclada | `d17a0ead` (retomada por outra sessão; 61 folhas, `localizacao/por_parametro/`, 28 tabelas de índice consertadas) |
| L15 | **mesclada PARADA** em 16/10, com o que estava pronto (palavra do Gabriel: "já paramos com ela"): 6 folhas + 10 escritas dos blocos de candidata + mãe `_MAE_esquete_encenado.md` (a pasta `esquete/` proposta não foi criada); 39 de 47 blocos; 23 handles saneados; o que ela não fez (R5, R11, R12, R19, R20, R21; fila de 203) fica em `historico/L15/` | `f0371d98` (sem merge de git: a caixa já estava na worktree) |
| L16 · L16G | mescladas com a palavra do Gabriel (15/10 à noite); a sessão que fez a rodada parou com tudo no staged e o commit foi feito em 16/10 | `c0e541fb` (antes: merges de git só para trazer as caixas, `89474e56`, `0e3e0e6f`, `78aed496`); 234 folhas, `Familias_de_forma.md`, pacote do agente B da L16G NÃO mesclado |
| L10G | mesclada SOZINHA em 16/10 (encerrou às 00:17; a L10 segue viva); mapa de destino feito no merge; 121 folhas, 2 subpastas novas, mãe do vídeo gerado | `43ed1a92` (antes: `1d622e94`, merge de git só da caixa) |
| toolkit | os 4 scripts da L16 (`ig-igapi-json.py`, `ig-threads-json.py`, `tools/colab/pacote_post_vm.py`, `ciclo_lista_logada.sh`), testados com fixtures | `c4825863` |
| toolkit | os scripts da L10G (`ig-recupera-video.sh`, `ig-igexport-painel.py`, `ig-resumo-item.sh`), testados sem rede com `node` falso e stubs | `d0155037` |
| L13 | mesclada em 16/10 (encerrou às 17:25); 144 folhas, mãe do texto fixo como conteúdo, 87 acréscimos, 187 recíprocas | `6ce588b1` (antes: `272b53ee`, merge de git do branch vivo com a caixa) |
| L13G | mesclada em 16/10, logo depois da L13; 126 folhas (5 legendas em `texto_do_post/`), 19 de 70 linhas de acréscimo, 20 famílias; X37, X45, X48 pendentes mas com listas no checkout compartilhado | `64b2e77e` (antes: `4a13612c`, merge de git da caixa) |
| L10 | mesclada em 16/10 (encerrou às 20:02, A-050; pacote FINAL `45aebc2e`; marca d'água em `texto_na_tela/` pela escolha do Gabriel): 80 folhas da caixa + 16 escritas no merge, 6 apêndices de `como_encontrar_*`, mãe nova do post de citação, 224 blocos de acréscimo, 3 correções; check-up 23/0/0/0; **todas as branches do treino estão na worktree** | `0328f13b` (antes: `5f94e4d1`, merge de git da caixa) |

## 3. Como retomar (outro agente)

1. Ler, nesta ordem: o MD executivo (acima) · `_treino/PROCESSO_MERGE_NUVEM.md` · `_treino/NOTAS_PARA_O_MERGE_do_controle_Lotes_8_a_12.md` ·
   o pacote `MERGE_<X>*.md` da próxima branch · `MERGE_L12_aplicado.md` (o modelo de documento da rodada).
2. Trabalhar **só** em `C:/dev/VELUNA-merge`. Scripts em `_treino/verificacao/scratch/merge_15-10/` (receita no §4 do MD executivo).
3. Um commit por branch, por caminhos; atualizar o §2 e o §6 do MD executivo e este arquivo.
4. Relatório ao Gabriel começando pelo estado do Git; ele não digita comandos.

## 4. Decisões globais deste merge (valem para as próximas branches)

- As `_candidatas/` **entram** (regra n = 1 do diretor), com o n declarado.
- `00_bases/localizacao/` é a **casa única** do "como achar / como reconhecer" (as pastas de L8_RESTANTE, L9 e L10 entram nela); folha de UM parâmetro vai para `localizacao/por_parametro/` (L8_RESTANTE), guia de camada inteira vira apêndice do localizador (L9).
- Ligações e índices: usar `ligacoes_L8R.py` como modelo (o `anexa()` da L9/L11 perdia a linha `|---|---|` das tabelas novas).
- **Tipologia em passada única no fim**; até lá, as classes candidatas ficam na seção de espera de cada lote.
- `branches/<X>/` vai para `_treino/historico/<X>/`; o que foi para o destino sai da caixa (movimento, não exclusão).
- Acréscimo = seção datada no fim do alvo; correção = bloco CORREÇÃO também junto do texto antigo; duplicata de conceito = mãe + filhas.

## 5. O que fica em aberto (as cinco branches entraram; conclusivos escritos em `f1ad7492`; L16 + L16G em `c0e541fb`)

- **Conclusivos do merge pendente:** `C:/dev/VELUNA-merge/agents/prompt-lens/TREINO_PL4.0/_treino/MERGE_PENDENTE/` — `00_LEIA_PRIMEIRO.md` (ordem,
  como juntar o Git, decisões globais, famílias entre branches), um por grupo (L16+L16G, L10+L10G, L13+L13G, L15) e `TIPOLOGIA_PASSADA_UNICA.md`.
  **O merge de qualquer uma delas só acontece quando o Gabriel avisar.** L16 e L16G já entraram (`c0e541fb`; documento
  `_treino/MERGE_L16_e_L16G_aplicado.md`); a L10G entrou sozinha em 16/10 (`43ed1a92`, `_treino/MERGE_L10G_aplicado.md`). A L13 entrou em 16/10 (`6ce588b1`). A L13G também (`64b2e77e`). A L10 também (`0328f13b`, `_treino/MERGE_L10_aplicado.md`). A passada única da Tipologia também (`a950bae2`, `_treino/MERGE_TIPOLOGIA_passada_unica.md`). A L15 entrou PARADA, com o que estava pronto (`f0371d98`, `_treino/MERGE_L15_aplicado.md`). Falta a L10
  (em execução).
- Abertos da L16 + L16G (§9 do documento da rodada): os 4 scripts da L16 para `tools/` em commit próprio; o guia de B
  `GUIA_MEDICAO_TRANSCRICAO_INSTAVEL.md` (trazer ou não); releitura dos "0 cortes = plano único"; as 8 irmãs em branches pendentes.
- Passada única da Tipologia; revisão fina dos acréscimos no corpo das folhas; as 10 receitas da L9 sem a linha `etapas:`; defeitos de toolkit
  medidos (MD executivo §5); miniaturas de terceiros em `test-runs/*/media/_mini/` no checkout principal; merge na main e push (palavra do Gabriel).
- **Fora do método, para o Gabriel:** token do GitHub exposto na máquina de nuvem das G (`CONCLUSIVO_L16G.md` §6: trocar o token); 4 índices da
  caixa L12 sem commit no checkout compartilhado; os scripts do merge ficam fora do Git (`scratch/` está no `.gitignore`).

## 6. Prompt pronto para outro agente continuar (Claude Code nesta máquina, aberto em C:\dev\VELUNA-merge)

```
Você vai continuar o merge das branches de treino do Prompt-Lens que outra sessão começou em 15/10/2026, a pedido do Gabriel. Trabalhe SÓ na worktree C:\dev\VELUNA-merge (branch git merge/prompt-lens-finalizadas). Nunca no checkout compartilhado C:\dev\VELUNA (as branches vivas L10, L13, L15, L16 e as G commitam lá), nunca na main, e sem push. Não use a ferramenta de subagente. O Gabriel não digita comandos: você executa e relata.

1. Leia primeiro, na worktree: agents/prompt-lens/TREINO_PL4.0/_treino/EXECUCAO_MERGE_15-10.md (o MD executivo: §2 estado por branch, §3 regras e decisões globais, §4 receita da rodada com os scripts, §5 o que falta, §6 diário). Depois: CLAUDE.md da raiz, agents/prompt-lens/CLAUDE.md, _treino/PROCESSO_MERGE_NUVEM.md, _treino/NOTAS_PARA_O_MERGE_do_controle_Lotes_8_a_12.md e _treino/MERGE_L12_aplicado.md (o modelo de documento de rodada).

2. Confira o Git antes de confiar no diário: git -C C:/dev/VELUNA-merge log --oneline -10 e git -C C:/dev/VELUNA-merge status --short. O que o §6 dá como feito e o disco não tem, refaça. O que estiver no working tree sem commit é da branch em andamento: termine essa rodada antes de abrir outra.

3. (FEITO até `d17a0ead`: as cinco entraram; o próximo passo é o do item 6.) A ordem foi L12 → L14 → L11 → L9 → L8_RESTANTE, começando pela primeira que não tem commit de merge, e faça cada rodada pelos 14 passos do §4 do MD executivo, com os scripts de agents/prompt-lens/TREINO_PL4.0/_treino/verificacao/scratch/merge_15-10/ (merge_copia.py, merge_acrescimos.py, status_candidatas.py, reposiciona_links.py, links_estritos.py; mapa_L12.tsv, mapa_L14.tsv, ligacoes_L12.py e ligacoes_L14.py são modelos). O pacote de cada branch está em _treino/branches/<nome da branch>/ (MERGE_*.md, anexos, ACRESCIMOS_*.md, Double Agent MD); a L12 já foi para _treino/historico/L12/.

4. Regras que valem sobre os pacotes (decididas neste merge, ver o §3): folha nova sempre, mesmo com n = 1, então as _candidatas/ ENTRAM no destino com o n declarado; 00_bases/localizacao/ é a casa única do "como achar e como reconhecer" (as pastas _reconhecimento/ da L8_RESTANTE e _como_achar/ da L9 entram nela); a Tipologia se renumera numa passada única no fim, e até lá as classes candidatas ficam na seção de espera de cada lote; acréscimo entra como seção datada no fim do alvo, com contagens em delta; correção de texto antigo ganha também um bloco CORREÇÃO junto do trecho antigo; duplicata de conceito vira mãe e filhas, sem apagar nada; a caixa branches/<branch>/ vai para _treino/historico/<branch>/ com git mv e o que foi para o destino sai da caixa; merge é revisar e fundir, não só colar. Handle só em PESQUISA_*; marca, preço e fala de terceiro em [SLOT]; pessoa adulta declarada; mídia nunca no Git.

5. Ao fim de cada branch: check-up (links_estritos.py com 0 quebrados; verificar_arvore.py caminhos --zona vivo sem referência nova; orfas com 0 "só histórico"; duplicatas; grep de @, hex e preço nas folhas tocadas), o documento _treino/MERGE_<branch>_aplicado.md, um commit por caminhos (agents/prompt-lens/TREINO_PL4.0, useful_Veluna e tools/ig-extract/README.md se tocado; conferir o staged), e atualizar o §2, o §5 e o §6 do MD executivo e o arquivo C:\dev\VELUNA\multi_agent_continuity\08_MERGE_DAS_BRANCHES_FINALIZADAS.md (fora do Git). O Gabriel pediu para seguir as cinco branches sem parar entre elas; mande um relatório curto por branch, começando pelo estado do Git, dizendo o que deu certo e o que não deu.

6. Os conclusivos já estão em `_treino/MERGE_PENDENTE/` (`f1ad7492`). L16 e L16G já entraram (`c0e541fb`); a L10G também (`43ed1a92`). A L13 também (`6ce588b1`). A L13G também (`64b2e77e`). A L10 também (`0328f13b`, `_treino/MERGE_L10_aplicado.md`). A passada única da Tipologia também (`a950bae2`, `_treino/MERGE_TIPOLOGIA_passada_unica.md`). A L15 entrou PARADA (`f0371d98`). Não mescle a L10 sem a palavra do Gabriel. Quando ele avisar, siga o `MERGE_PENDENTE/00_LEIA_PRIMEIRO.md` (refazer a foto com `levanta_pendentes.py`, juntar o Git na worktree, decidir as famílias do §6 dele) e o conclusivo da branch; depois os 14 passos do §4 do MD executivo.

7. No fim, não faça merge na main nem push: pergunte ao Gabriel.
```
