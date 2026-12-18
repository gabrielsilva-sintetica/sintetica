# Drive: pastas de clientes e do CRM organizadas — memória do agente

- **Data:** 2026-10-28 · **Agente:** claude-code (chat "Drive: organizar pastas de clientes e do CRM") · **Projeto/branch:** feat/painel-clientes-crm (só esta memória; nada commitado por este chat)

## 1. Estado em uma tela
- As 12 empresas (Carteira: IOCUS, ÁUREA CUSTÓDIA, K2CON, FENSOR, VIA PERMUTA; CRM: FAENOL, DOIZ, ALL HANDS, AZZAS, GRUPO COLABOR, MERCURE HOTEL, PIEMONTE HOTEL) têm pasta em `SINTETICA SOLUTIONS › Clientes` ou `› CRM`, organizadas no padrão da IOCUS:
  - subpastas `01 Contexto e atas`, `02 Contratos e propostas`, `03 Produto e design`, `04 Mídia`, `99 Referências (atalhos)`;
  - `05 Agentes e execução (cópias locais)` onde há agente ou execução local: IOCUS, Via Permuta, DOIZ, FENSOR, Áurea, K2CON;
  - Doc `00 Contexto <EMPRESA> (gerado pelo agente)`: quem é, segmento, contatos, o que a Sintetica faz ou propõe, escopo, estado, próximos passos, repositórios, credenciais (só a existência), fontes com link;
  - Doc `01 Índice de arquivos (gerado pelo agente)`: tabela por subpasta com nome, tipo, link, data e uma linha do conteúdo.
- FENSOR e VIA PERMUTA ganharam pasta nova em `Clientes`. As pastas da raiz continuam onde estavam e entram como atalho na `99`.
- Na raiz de `Clientes` e de `CRM` há o Doc `00 Índice geral ... (gerado pelo agente)` com empresa, resumo, pasta, contexto e índice.
- IOCUS: o `00 Contexto IOCUS` é da sessão anterior e não foi reescrito. Ganhou o índice e a pasta 05.
- Os prospects ALL HANDS, AZZAS, GRUPO COLABOR, MERCURE HOTEL e PIEMONTE HOTEL quase não têm material no Drive. O Doc de contexto deles traz o pedido do Gabriel (Doc "Máquina A2A - V1", 28/10) e a lista de prospects. A pesquisa comercial é do chat "Painel | Clientes e CRM".

## 2. Decisões e o porquê
- Nada foi movido nem apagado. Arquivos que já estavam no Drive entram como **atalhos**. Arquivos locais úteis entram como **cópias** na pasta 05. Pedido do Gabriel em 28/10: "os arquivos locais que forem úteis, joga lá também fazendo upload, por exemplo, JSONs de agentes". Objetivo: o Vega saber em que ponto o agente em produção parou e o que falta.
- Exports do Sim Studio que trazem token têm `[contém chave de API]` no nome. Os Docs de credenciais ("Dados Aurea", "Dados FENSOR", "Dados Iocus", "senhas e credeciais - IOCUS") ficam intocados, na `99`, e fora dos resumos.
- Documentos pessoais do Gabriel que só citam a empresa ficaram de fora: Routine, Business, Demandas rápidas, Planos de última hora, e os Docs pessoais sobre a K2CON.
- O catálogo da DOIZ (234 pastas de casa) entra como atalho da pasta inteira, não casa por casa.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Atalho e upload pela API REST do Drive** com o OAuth do painel (variáveis `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN` em `~/.sintetica/painel-drive-b6.env.local`; conta silva.gab.music539@gmail.com).
  - Doc criado subindo HTML com `mimeType: application/vnd.google-apps.document`; atualizado com `PATCH upload?uploadType=media` em text/html.
  - Scripts usados (fora do Git, no scratchpad da sessão): `gd.py` (cliente REST), `content.py` e `content2.py` (dados), `build.py` (idempotente: reaproveita pasta, atalho e Doc de mesmo nome).
- **Busca no Drive:**
  - `name contains` faz prefixo por palavra;
  - `fullText contains` traz muito ruído: "Dito" é palavra comum, e "Colabor" casa com "colaborador".
- **Atas do Gemini por empresa:**
  - Áurea: 24/06, 02/09, 02/10, 16/10;
  - FENSOR: 09/10 (Nicole Faria);
  - IOCUS: 31/08, 08/09 16h, 10/09, 15/09, 05/10;
  - de outros assuntos: 09/09 (Adriano, corretora de seguros), 08/09 17h30 (Jair Borges), 30/06 e 04/08 (SJV/turismo).
- **Exports locais dos agentes:**
  - `C:\Users\Gabriel\Downloads\MVP-4-Via-Permuta-Fluxo-Grupo-2-v13.json` (última, 21/10) e v12;
  - `MVP-1-Iocus (5).json` (27/09);
  - DOIZ-SDR v2 em `C:\dev\VELUNA-wt-main\agents\zombee\test-runs\DOIZ-SDR\fluxo\`;
  - kit da v12/v13 da Via Permuta em `C:\dev\VELUNA\agents\zombee\test-runs\ViaPermuta-MVP4` (branch `prompt-lens/lote2-branchA`).
- **Test-Run 3 do Prompt-Lens:** `ugc` e `animacao` são da Áurea; `ugc2` é da FENSOR.

## 4. Como continuar (próximos passos exatos)
1. Ao surgir arquivo novo de uma empresa (ata, proposta, export novo do agente), coloque atalho ou cópia na subpasta certa e acrescente uma linha no `01 Índice`. Rodar de novo `build.py <chave>` refaz o índice sozinho.
2. Quando o chat "Painel | Clientes e CRM" fizer a pesquisa dos prospects, acrescente o resumo no `00 Contexto` de cada um ou salve um Doc de pesquisa na `01`.

## 5. Pendências e riscos
- A pasta 05 guarda **cópias**: se o export ou o MD local mudar, a cópia envelhece. O índice registra o caminho de origem e a data do arquivo local.
- Contatos de DOIZ, FAENOL, AZZAS, MERCURE e PIEMONTE não estão no Drive.

## 6. Ligações
- `[[2026-10-28--claude-code--clientes-crm]]`, `docs/diario/execucoes/C2-painel-clientes-crm--MD_EXECUCAO.md` (tabela "Pastas do Drive").
- `contexto/projetos/*.md`, `contexto/06_respostas_do_gabriel_2026-10-27.md`.

## 7. Tabela final: pastas e Docs criados (ids)
| Empresa (slug) | Grupo | Pasta | 00 Contexto | 01 Índice | 05 Agentes e execução | Atalhos / cópias |
|---|---|---|---|---|---|---|
| IOCUS (iocus) | Clientes | `1LTdFfwjehsfZJZDeSeXtCXS4N-nemw8I` | `1XEqc6HnhQtzxUsN56eRHa0O5CU68eq8PGODeWsQ8GTs` | `1XAMPLBxT9l_sLL7jVe9PmU2fkEuKch9NtHervqcU_m0` | `1nw3vnaFpSKdHkr-tNo0096eCWTEXRlpw` | 0 / 7 |
| ÁUREA CUSTÓDIA (aurea) | Clientes | `1eiz7KOZgni_7_eqbQKK62TkGd8vM6EMA` | `16UhoZ6tA5hkZmSi62Wtufk-Nrj-YjX0wPQyjO5LZVjM` | `1rXLy0NnP44lwyoDUlKWkzdhIee0y9qNIq6hWhjUHbDQ` | `1oBgW_3ZUC0bTu0sbVBt5kn6kgNgdJ3ug` | 42 / 10 |
| K2CON (k2con) | Clientes | `1KI1cS2_Hbnh2AL2nu4c_TYk3qYNjnPhr` | `1lL3WOXhUnIVEKw9BNU-RMiU29ibWylGL-9OG2Tben8I` | `14yiXdVOVMagI8513KBTFGw0C24WhLkvJnk_fIBcHBpk` | `1Ud3L8jKErqVewlBw6_an-EgMxrMEirzr` | 25 / 3 |
| FENSOR (fensor) | Clientes | `14DxfW_oskUkWABOkGkRL8GhINXD4ai2U` | `1Cp1C9lS5o-xkJHjkLC7uDh4P06fFqRB-5L2d3gkhoyw` | `1v7n8XOOeFUjrkDGetXDggn_5qHHSgpknJFTaplBWf4Q` | `143zdv9PR4tl6VKXVo_TRTFlROWVygPvg` | 18 / 3 |
| VIA PERMUTA (via-permuta) | Clientes | `1LWQ1s1gSt2AttzEhkLzCgPIzNZQr61-O` | `1AGyaBferITQOE4N1GjW4dOozIr4SQG0ABITzzNGP2hU` | `1U92OHcNiOFzu4jvnJPuytYwhgV40aqdrp9uwPaWvlqs` | `1uwARnHL0ldvHhpI96700ggkYT_cPJ6lm` | 14 / 8 |
| FAENOL (faenol) | CRM | `1F7574lv3tW-c7z2cZo-vQsO7H14z2d2I` | `1qpywMznAG2KfuoP1q_BKmQY9orQ_wCk71eEZKDRL_2g` | `1TH-pFR83Vz7GYo8NPIWSZaoUm-b5NR-UmULf4mM0IlM` | `-` | 18 / 0 |
| DOIZ (doiz) | CRM | `1A8ThEux8qtlBqsUbGt19vYJyF4tGSVRL` | `1-R2KBXkr0qWwl5QdoRuMI3e8s1O7XA3HMM3Vo5Mn-yQ` | `1Mt8bvbfbKv45fkrQuAhdaHAsYE6YjVY-fQSdcQm1R5o` | `1uE5ciILP5prRiVOSL1ntUBN9YtR5mkzk` | 9 / 20 |
| ALL HANDS (all-hands) | CRM | `1_lOM75_mTiDWT_pwZw2BiOo60uEFqLBN` | `1xXjSBUlEbGLFAyutO3PTtTN0lRGlXsKcCTsh_KJlsgM` | `1p-apXTyH0RV1Ql9eNOr0SXzsK8CXX-LC4BtEVYYz6gQ` | `-` | 2 / 0 |
| AZZAS (azzas) | CRM | `1OQ_KBPq3QGSWjp4OkULKCDeNhcHSAHJ8` | `1bebSu7ZrBxj-0jjj6Hi_1R7M6-caxPGY8gj2vuVblmk` | `1sVO6Yc7wxp6EsQ4rtodNcp6mc8S3pk0BajusaSdke_o` | `-` | 2 / 0 |
| GRUPO COLABOR (grupo-colabor) | CRM | `1r5czzRE4O5CuxqQWfBfWo9niNpJ3tJfq` | `1E7HfmhZzWiwSFHXp3Zl8BOI5g4lc9I7A8VTEItdEER4` | `1HtAw0ISrcY8G9eWHs6AxODa0ixzH47_-H_rfxsecTdg` | `-` | 4 / 0 |
| MERCURE HOTEL (mercure-hotel) | CRM | `1ld0y0_b9ELwG21V7CTY4cZgeHMvgzlwg` | `1LdG1TtWVmp5YHiZ6W7QUsrI4oFVrOkLB47Lup47_Uio` | `1eQBQpaFOq6R5vYuOfLOlVKt9zAumDAm1Iz1drXwHDy4` | `-` | 2 / 0 |
| PIEMONTE HOTEL (piemonte-hotel) | CRM | `1zd-v41pMvZ8OcR5LMIbrFugwgBECyg1y` | `17WEszXMLNdk6-aDIIcAK2Jj4mLJ9NVxMzQFpIc9GWZo` | `1vTJWYNp0D0aJEGniWbqswmJqgqFfdI_CIxIsIwxWiEE` | `-` | 2 / 0 |

Índices gerais: `SINTETICA SOLUTIONS › Clientes › 00 Índice geral de Clientes (gerado pelo agente)` = `1f1BXBIDt3QCP7bNz-ydUv4BMoBT59YU0tQxHPgqz6_E`; `SINTETICA SOLUTIONS › CRM › 00 Índice geral do CRM (gerado pelo agente)` = `1IUQMQ185VMXx7JFA0lEtYsjix70oD1H2D4EyKRimx9U`.
Subpastas por empresa (ids completos): ver `ids.json` copiado na pasta de notas compartilhada da sessão. FENSOR e VIA PERMUTA ganharam pasta nova em Clientes; as pastas da raiz (`13vkoPkXzd4fJoW1U5YkmHUDcvMWqqXs6`, `18m-AOvS74zLEJLkbUpymGy_vwGYKeF37`) seguem onde estavam, como atalho na 99.
