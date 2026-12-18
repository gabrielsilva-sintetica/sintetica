# B11 — feat/geracao-multimodelo — MD de execução

```
RETOMADA
Estado: feita (2026-10-28). Aceite verde, menos o que saiu do escopo por decisão do Gabriel (scripts de API). Nada commitado.
Próximo ato: merge pelos agentes separados (painel: 99_PROMPT_AGENTE_DE_MERGE.md; front-end: commit único e merge
             --no-ff do AGENTS.md de lá). O Gabriel decide se o contrato 11 muda (seção "O contrato 11 diz X").
Worktrees: C:\dev\Sintetica-wt\geracao-multimodelo (feat/geracao-multimodelo, ref 5ca54f6)
           C:\dev\aprendizado_frontend-wt\geracao-multimodelo (docs/geracao-multimodelo, ref fa721b9)
Executor: Claude Code (pedido do Gabriel em 2026-10-28: "faz tanto B11 quanto B12 aqui")
Prompt: C:\dev\Sintetica\painel\branches\B11_feat-geracao-multimodelo.md   Contrato: 11 (na main)
```

## Decisões do Gabriel nesta execução
- **Rotas de API ficam como estão** (2026-10-28): "vai sair mais caro e com menos limite". O tópico T4 (CLIs `gerar_imagem_gpt.py` e `gerar_midia_grok.py`) **não foi feito**. As rotas ficam só documentadas no contrato 11, sem script e sem chave. `OPENAI_API_KEY` e `XAI_API_KEY` entram na tabela de ambiente como planejadas, sem uso.

## Aceite
| id | verificação | estado | evidência |
|---|---|---|---|
| B11-1 | Medição dos dois sites | **passou** (reaproveitada) | Teste T24 da B8 (mesmo dia, mesmo navegador): opções de cada site, cota, tempo, download, tamanho real, formato, alfa, C2PA, vídeo. Tabela em `navegador.md` §6 do kit |
| B11-2 | `navegador.md` completo e seguido de verdade | **passou** | Prova abaixo: §0 (decisão), §2 (ChatGPT) e §5 (download, conferência, pós-processo), passo a passo |
| B11-3 | Teste sem rede das CLIs | **fora do escopo** | T4 cancelado por decisão do Gabriel (rotas de API só documentadas) |
| B11-4 | Peças de prova com tamanho, alfa e duração conferidos | **passou** | GPT 16:9 e Grok (série de 4 texturas, 4 brilhos, vídeo de 6 s) medidos na T24. GPT com fundo transparente nesta prova: 1254×1254 `rgba`, cantos com alfa 0, C2PA; derivados AVIF (2 trilhas) e WebP (`yuva420p`) com `<picture>` |
| B11-5 | Kit, workflow, skill, regra e rituais coerentes com o contrato 11 | **passou** | README §0 (três faixas e a ordem para escolher), `navegador.md`, `MODELOS_DE_PROMPT.md` §8, `antigravity/{rules,skills,workflows}`, `rituais-eficiencia-e-branches.md` (§1, regra de ouro, §5) e `RITUAIS.md` (Ambiente e Geração de imagem) dizem a mesma coisa |
| B11-6 | `agentes/geracao/README.md` e `docs/integracoes/geracao-de-midia.md`; chaves só como nome; nada da conta | **passou** | os dois escritos; nenhum link de conversa nem dado da conta |
| B11-7 | CLI real ou NÃO TESTADO | **fora do escopo** | ver B11-3 |
| B11-8 | Lista "o contrato 11 diz X, a medição deu Y" | **feito** | ver a seção abaixo |
| B11-9 | Varredura de segredos; nada acima de 5 MB no Git | **passou** | `grep` de segredos nos 6 arquivos do painel: zero. No front-end, os 2 achados são as próprias linhas que documentam o `grep` (`RITUAIS.md:149` e `rituais-eficiencia-e-branches.md:81`). Nenhum arquivo acima de 5 MB; nenhum link de conversa |

## O contrato 11 diz X, a medição deu Y (para o Gabriel decidir)
| Contrato 11 | Medição (T24 e esta prova) |
|---|---|
| Gemini é a faixa do "4K de verdade" | O "original 4K" do Nano Banana Pro pelo Antigravity (T23) tem **1376×768**. Os derivados de 2560 e 3840 px publicados na B8 são ampliações |
| GPT no navegador: tamanho "a medir" | **1672×941** em 16:9 (pedido 3840×2160); não há seletor de tamanho. "Redimensionar" amplia e apaga o C2PA |
| GPT: fundo transparente por pedido | **confirmado**: PNG `rgba` em 1254×1254 (1:1), cantos com alfa 0. "Remover fundo" não precisou e deixou mais reflexo |
| Grok: 1K e 2K (relatos) | **1408×1408** em 1:1; JPEG; **sem alfa** |
| Grok vídeo: 720p a 1080p, 6 a 10 s | **720p** no plano atual (1080p recusado: "not available on your current plan"); 6, 10 ou 15 s; vem com áudio AAC |
| Cota do Grok | janela de 18 h por tipo (imagem, imagem pro, edição, vídeo, vídeo 720p), além do pool semanal dividido com o Grok Bot |
| Procedência | GPT e Grok gravam **C2PA**; o Grok grava também EXIF "Signature" |

**Decisão do Gabriel (2026-10-28):** nada de trava. "A Gemini sempre gera muito bem em 4K"; o GPT e o Grok entregam o máximo
deles (o Grok sobe para 1080p no vídeo quando o plano subir). Regra: **resolução máxima sempre, conferida no arquivo**;
se a Gemini vier abaixo do 4K pedido (como na T23), gerar de novo pela rota que entrega 4K. Contrato 11 revisado na main
(`c8099af`).

## Prova (esta sessão, pela rotina `navegador.md`)
1. **Decisão (§0):** objeto de marca 1:1 com fundo transparente → faixa do GPT (peça elaborada). Pedido do modelo 8-a do `MODELOS_DE_PROMPT.md` (esfera de vidro fosco com brilho lilás, paleta `#B1AAE4`, `#a855f7`, `#F4F3F0`), compilado num texto só, com tamanho e fundo no fim.
2. **ChatGPT (§2):** `chatgpt.com/images`, esforço Alta, ≈ 45 s. O visualizador mostrou fundo escuro e um reflexo.
3. **Remover fundo:** testado (gera outra imagem, ≈ 40 s).
4. **Download (§5.1):** Baixar → o arquivo ficou como `.tmp` em `Downloads` até o Gabriel confirmar no app. Depois virou `Orbe de vidro … .png` e foi movido para `C:\dev\_painel_assets_originais\geracao-multimodelo\gpt\` (`gpt-esfera-vidro-original.png`, `gpt-esfera-vidro-sem-fundo.png`).
5. **Conferência (§5.3):**

   | arquivo | tamanho | pix_fmt | alfa nos 4 cantos | alfa médio na faixa de baixo (reflexo) | C2PA |
   |---|---|---|---|---|---|
   | original | 1254×1254 | rgba | 0 0 0 0 | 32 | sim (OpenAI) |
   | sem fundo | 1254×1254 | rgba | 0 0 0 0 | 48 | sim (OpenAI) |

   **O original já vinha transparente**: o fundo escuro era só o visualizador.
6. **Pós-processo (§5.5):** `imagem_para_web.sh` com larguras 320, 640 e 960.
   - **Defeito achado e corrigido no kit:** o AVIF saía com uma trilha só (`gbrp`), **sem alfa**, ou seja, com fundo preto. Agora, entrada com alfa sai com duas trilhas (`yuv420p` e `gray`).
   - Pesos: AVIF de 3, 7 e 13 KB; WebP de 8, 22 e 45 KB.
   - AVIF decodificado de volta: alfa 0 nos cantos e 254 no centro. Composição sobre `#F4F3F0` e sobre preto, limpa nos dois (`prova-alfa-avif.png`, no scratchpad da sessão).
   - Imagem opaca continua com uma trilha.

## Achado no painel (fora do touch desta branch)
Três AVIF da A6 na main perderam o alfa pelo mesmo defeito: `apps/painel/public/painel/agent/agent-core-{idle,thinking,dispatching}.avif` têm 1 trilha `yuv420p`, e o WebP irmão tem `yuva420p`. Hoje nenhum código usa esses AVIF (são reserva, citados só no README e no MANIFEST). Quem for usar refaz com o `imagem_para_web.sh` corrigido. Dono natural: a B8-3 ou a B7.

## Ler / Touch / Do not touch
- **Touch (Sintetica):** `agentes/geracao/README.md` (novo), `docs/integracoes/geracao-de-midia.md` (novo), `docs/ambiente/ENV_E_CHAVES.md` (seção B11), `a2a/referencia/02_*.md` (§8 novo) e `05_*.md` (aviso do pool do Grok e §9 novo), este MD.
- **Touch (front-end):** ver `C:\dev\aprendizado_frontend\docs\diario\execucoes\37-geracao-multimodelo--MD_EXECUCAO.md` (na main de lá, depois do merge).
- **Índice de integrações:** `docs/integracoes/README.md` é da A1 e do merge. Linha a somar: `geracao-de-midia.md` — geração de imagem e vídeo em três faixas (B11).

## Achados para o Gabriel
- **Pool do Grok:** o Grok Imagine gasta o mesmo pool semanal que o Grok Bot usa para orquestrar (`a2a/referencia/05` §3). Volume alto no Imagine aperta o Grok Bot.
- **Download por script é o padrão** (decisão do Gabriel, 2026-10-28): compartilhar e baixar o original pelo `baixar_gerado.sh`, sem clique manual. O script escolhe o PNG original entre as versões da página pública (a primeira é uma miniatura de 1200×630).
- **Download no navegador do app:** cada download pede a sua confirmação no app. Antes disso, o arquivo fica como `.tmp` em `Downloads`.

## Merge (2026-10-28)
Integrada na main no merge da B8, B11 e B12 (relatório: `docs/diario/execucoes/MERGE-B8-B11-B12--RELATORIO.md`). Lado do front-end: commit `a5f15bc` e merge `150579d` na main de `gabrielsilva-sintetica/aprendizado-frontend`, com push.
- **AVIF da A6 sem alfa (achado acima):** refeitos no merge, a partir dos originais de 1024 px, com a trilha de alfa (cantos ≈ 0, centro opaco). `MANIFEST.md` atualizado.
