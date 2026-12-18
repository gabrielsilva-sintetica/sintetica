# Drive — onde ficam os arquivos pesados deste repositório

Tudo que **não** vai para o Git (mídia, capturas de tela, componentes grandes, pacotes e exportações pesadas) fica no
Google Drive da conta **silva.gab.music539@gmail.com** (a mesma de "SINTETICA SOLUTIONS", outras pastas de processos…), na pasta:

**SINTETICA SOLUTIONS › aprendizado-frontend** — https://drive.google.com/drive/folders/1FFylgoETPZpYy5HVm_yUYsW9zlQd8U-V

Repositório Git correspondente (privado): https://github.com/gabrielsilva-sintetica/aprendizado-frontend. Na raiz da
pasta do Drive, o Google Doc [LEIA-ME — repositório](https://docs.google.com/document/d/1JNndk_5SSV_A40J7foiNZ365nu-tZsfyAlN1jDbZmZQ/edit)
aponta para o repositório e repete as regras abaixo (a fonte é este arquivo).

| Subpasta | ID | O que vai | Nome do arquivo |
|---|---|---|---|
| `capturas` | `1IRifEgvY5mk6G0C7G0icibzk2pLi17iG` — [abrir](https://drive.google.com/drive/folders/1IRifEgvY5mk6G0C7G0icibzk2pLi17iG) | capturas de tela de sites e apps estudados (desktop e 375 px), por rodada | `r<NN>-<site-ou-app>-<desktop\|375>-<AAAA-MM-DD>.png` |
| `midia` | `1__E4FzUlWKHwYPa-LqJdx8oN7wM-KpuQ` — [abrir](https://drive.google.com/drive/folders/1__E4FzUlWKHwYPa-LqJdx8oN7wM-KpuQ) | vídeos e áudios **nossos** (gravação de tela de um teste, demonstração de um componente), imagens geradas por nós | `r<NN>-<assunto>-<AAAA-MM-DD>.<ext>` |
| `componentes` | `1depVu_jYc39BfjY03dUezCRMfGjgfmx6` — [abrir](https://drive.google.com/drive/folders/1depVu_jYc39BfjY03dUezCRMfGjgfmx6) | componentes e kits **nossos** grandes demais para o Git (pacote zipado de um protótipo, vitrine exportada) | `<nome>-v<versao>-<AAAA-MM-DD>.zip` |
| `pesados` | `1CpT2-DnnLaosFs68i6A3yTocHE7CNcyE` — [abrir](https://drive.google.com/drive/folders/1CpT2-DnnLaosFs68i6A3yTocHE7CNcyE) | exportações e conjuntos de dados (planilhas grandes, traces de desempenho, relatórios do Lighthouse/axe em JSON) | `<origem>-<assunto>-<AAAA-MM-DD>.<ext>` |

## Regras (valem para qualquer agente)
1. **O Git guarda texto; o Drive guarda peso.** Arquivo binário ou acima de **5 MB** vai para o Drive; no repositório fica
   só uma linha no MD que o usa, com o link (ex.: "captura: [r05-stripe-375](https://drive.google.com/…)").
2. **Registre todo upload** na tabela "Inventário" abaixo (data, arquivo, subpasta, link, de qual MD/rodada é).
3. **Nunca suba material de terceiros que não possamos redistribuir:** transcrição de vídeo, vídeo baixado, código-fonte de
   site alheio (como o `05_terceiros/webstar_raw/` local), fontes pagas, imagens de banco. Captura de tela de site público para estudo
   interno pode (pasta privada), sempre com fonte e data no nome.
4. **Nada de segredo** (token, senha, `.env`, dado pessoal real) no Drive nem no Git.
5. **Como subir:**
   - **Arquivos (PNG, ZIP, JSON grande):** copie para a pasta sincronizada pelo Google Drive para Desktop nesta máquina,
     `G:\Meu Drive\SINTETICA SOLUTIONS\aprendizado-frontend\<subpasta>\` — ela já é a pasta do Drive acima. Depois de
     sincronizar, ache o link pelo conector (`search_files` com `title = '<nome do arquivo>'`).
   - **Documento de texto pequeno:** conector do Google Drive (`create_file` com `parentId` = ID da subpasta).
   - O conector não serve para imagens e binários grandes (o arquivo inteiro iria dentro da chamada).
   - Sem o `G:` (outra máquina): peça ao humano para arrastar para a pasta e registre aqui.
6. **Mudou a estrutura?** Atualize este arquivo no mesmo commit.

## Backup do repositório (pasta pronta; backup só quando o Gabriel pedir)
- **Pasta:** Drive › Computadores › `Documents` › `Sintetica` › **`repo`** —
  [abrir](https://drive.google.com/drive/folders/1vh3Q2NSPfpJ27zow9jqkOtW46zRrjHv3) · ID `1vh3Q2NSPfpJ27zow9jqkOtW46zRrjHv3`.
  É a pasta local `C:\Users\Gabriel\Documents\Sintetica\repo`, sincronizada pelo Drive para Desktop (backup de
  "Documentos"): o que for gravado ali sobe sozinho. Criada em 2026-10-24 com um `LEIA-ME.md`; **nenhum backup feito ainda.**
- **Procedimento (quando pedido):**
  ```bash
  cd C:/dev/aprendizado_frontend && git status -sb                  # main limpo e igual à origin
  D=C:/Users/Gabriel/Documents/Sintetica/repo; DATA=$(date +%F)
  git bundle create "$D/aprendizado-frontend-$DATA.bundle" --all    # histórico completo, todas as branches
  git bundle verify "$D/aprendizado-frontend-$DATA.bundle"
  git archive --format=zip -o "$D/aprendizado-frontend-$DATA-arquivos.zip" HEAD   # opcional: só os arquivos
  ```
  `05_terceiros/repos_ref/` (≈ 3,1 GB de clones de terceiros) **não** entra: reconstrói-se pelo `05_terceiros/repos_ref/MANIFESTO.md`.
  Registrar o backup no Inventário abaixo (data, arquivo, tamanho, commit).
- **Restaurar:** `git clone aprendizado-frontend-<data>.bundle aprendizado-frontend` e depois
  `git remote set-url origin https://github.com/gabrielsilva-sintetica/aprendizado-frontend.git`.

## Inventário
| Data | Arquivo | Subpasta | Link | Usado em |
|---|---|---|---|---|
| 2026-10-23 | `LEIA-ME — repositório` (Google Doc) | raiz `aprendizado-frontend` | [abrir](https://docs.google.com/document/d/1JNndk_5SSV_A40J7foiNZ365nu-tZsfyAlN1jDbZmZQ/edit) | MD 36 (orquestração), Tarefa B |
| 2026-10-23 | `r05-amazon-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1RQDMdjdb21JOpCnA6GF-KGtPNt0a8xaI/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-amazon-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1WPHWEbxnku7_x3_UJsGyptTxhND_Wjr3/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-apple-store-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1WaVoH36mlXFkjmxNLt92CdhcopQ0_Rhx/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-apple-store-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1_R1heJ3mBSvMgJSetE-OjoZrJEMapj7K/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-natura-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1WdMf1kTNO1HjxYbSgR-sK3LwbHFzSktA/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-natura-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1-ekF9ldAAPcZnkxAgdGYTGGAkQ8uxZpB/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-ikea-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/105lr1TGXtYBKBD6OkImbRji-5gK2DN6o/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-ikea-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/11rTzbXY49UtcsevN1BEiHzG1u5mGNhIA/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-allbirds-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1lJr8JBby-7nSkaOEMICl9QLcmgWr7aCw/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-allbirds-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1spp-2P07w0GnkO6POquJfRwFyTrUXE7D/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-glossier-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1BjxuQxV2KJVb9G7uSawxG_LC7xt9AGhv/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-glossier-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1IFdxQJ2zz_FE7r1_EaYMYAG91VBsqfp6/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-renner-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1FzTODbSBqI7nRIxK1b5_HY2lYgmBtF8p/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-renner-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1poS_2dlaPauA2Ihpkm4qKnNGxhxTkQsq/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-shopify-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1_3r7ksWjB9xRWm92CLjpg8gvnKnQdZDF/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-shopify-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1cgRcnbeCvfhMkqLj2m4twU-pItXq7Z2f/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-airbnb-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/110ZiYBi0PZKlqY66ssUZ3nHLtmE93je0/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-airbnb-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1rynReB-dag5bEOV_Rh1-m7jzbYc_Nr1U/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-booking-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1L0QwcSxnWayVS_j5PRoN0POwPFjSfUCK/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-booking-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1cgRSekTzkqigXxqVyCwgrjoG-QZ86381/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-nubank-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1BQKLgQU_knzoqdOSSHafcyGUCwmwoj9a/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-nubank-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/14NpvU014uCUk9gAo8DBfnJMnlsqCd0DO/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-stripe-checkout-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1NEyLeQ8GptDkrWenyCfJK5Jx6BauM1m0/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-stripe-checkout-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1N4SYNWEO0b9mIlak5kfH7nNnTml0U3HO/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-gumroad-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1jPPMKNr7TrzWOvexGGshv25jW9YWUDE5/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-gumroad-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1TQAWXboVGVWqqrnAy0F59zAYrT9Ds2t8/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-hotmart-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1RevdMFpAbnYquZqP53mXHMD8p3zcHT43/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-hotmart-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1po6OV6M4HPbjRlcJQ4t-bUKWXuB5liqE/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-kiwify-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1aOgkWmwgikRsp-9tvcefOP2l0Nslq-QH/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-kiwify-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1FSAgtsSSF7aT10EMhNijmQ3AjLCiu19p/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-picpay-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1Tcpy1E_a29t7kfsjBNjMgHYgvrOsWKXI/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-picpay-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/16TSQ6f6MQrE-G5rOVVzzlAy4njwOA-Y5/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-inter-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1LUwE1s9nxZaTDY_UNYIskpxc0iEu3pSw/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-inter-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1N10Q1nRBiBHRS5LDf_-8-J9zyKvjLDzS/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-rappi-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1LevIw-KcLj7WmebqWJ72Y-EkOgdS-rK6/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-rappi-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1dYfcD919qCbNv6_9VLwk9xMJLyI7AWYN/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-uber-desktop-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1KKNgsP9qqG_MPgQvJ-mCmr0THmA9eUbh/view) | doc 25 (rodada 5) |
| 2026-10-23 | `r05-app-uber-375-2026-10-23.png` | `capturas` | [abrir](https://drive.google.com/file/d/1-aPPsqMP_3xuGU-5m5-MdUOJR5uFeWWe/view) | doc 25 (rodada 5) |
| 2026-10-24 | `r06-airtable-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1A-8felIw9GX6cBl8iZ3lwE8XPzKg19Cc/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-airtable-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1w1BXPwdtWScxW_Oq1HI_xvfmacCFU_GE/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-anthropic-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/19I3aLY6lkywii3RX0B9Nv6p_yXFkVnZY/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-anthropic-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1vycBc36exsXU27tJYe50y3mPwHFQLai_/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-apple-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1nVg76UGxnm2KoQdjaYUo2H5nWyETk7A6/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-apple-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/10otLDfJMR-_8H-gByr1uVyHdvlwrHatF/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-atlassian-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/16Zk6T2JQ4qULqeM8mS-HN5uZEBH1XO8K/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-atlassian-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1ZY4-PP6JDyFuYcD3kItT_VJZ6m5UId7X/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-cloudflare-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1iTA3RHbK32MRPloo3KE1AXDAPbWmCkdx/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-cloudflare-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1dnu0snHQjP_89PoXB9Il8xl9RO9wpDzv/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-datadog-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1z0EbNH2jTuhc8c2qRCYRtC2Awwng9_Ha/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-datadog-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1nrl-4QKBCfsoP8_oELdYITSDde99gcCL/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-dropbox-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1mzCEEKvtk1GEZIPPEMY1ZN0u_U3MVzIn/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-dropbox-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1DnndnyMmEmmkMXgBPqUkJKH6NuoSKeFa/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-figma-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1anLwQQ3rcMGDl5YVUwGdF0tZdlyJZwZE/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-figma-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1heeLuGHvonWBffkQr7FZny5sVgzra1yW/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-framer-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1wSBPV5Bl18Yufsl5HB785tAbCujmDEny/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-framer-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1DwzWsYACyScjgTUvnsCF-S0Jb_XHgxl6/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-github-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1FWVVBXeYe5j_h-F5TubGux48EGbtSNJj/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-github-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1NqhAEJA737USY8CW4veWbnGiNz4LuiWy/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-google-store-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1VhOU0KSIVJBXxjUhjBwhLNNe3Oq2q1OU/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-google-store-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1pyH3apFRVBQD19HYe0TfsowjFnAkHJoi/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-microsoft-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1oi7nPJArx5ew2Ll4OrvCR14vQ0TJiGfV/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-microsoft-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1gFb6_W0KliBOi6USRun3FMRLq8q30f3e/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-netlify-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/146M9p7GQqaDtLGgwZJELWcfyvKUAirNw/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-netlify-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1bl93zmKwofQq2h0jlAtzFhUptTlM2dM4/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-notion-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/17-UFJd3RX_tQa_r8tDy1VhW9UExQcNvh/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-notion-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1BioX6wbc8byEXc3BrwBCSzGmnl3r_jWf/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-raycast-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1l4wL5DQHRdG651HheJC0CI3ykoB6_ydQ/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-raycast-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1Fmh2H1ePP53BOdjeUPP6nTOZaA1DR8DG/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-rdstation-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/164uB2mxPiL6NPyVvxOUinU-5Q9rsuoNx/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-rdstation-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1VmRyl68nwyvOpbFGX7pzSXQSoV4beUSX/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-samsung-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/15atLuuMyBTOT2BEnA4Mlo3UZ43LUcIq1/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-samsung-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/14YbJFirsqhnB1mr2W8ktkLzRsD5MJNDu/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-slack-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1KHz2OUWCC_Ljna0f-vc0Co082RSZf_Ul/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-slack-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1PQOfTGyHhI-fp8YJV4ceLYmCEWNG5_CG/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-superhuman-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1Y-URAr6yfJUH1_4k5gXK-GzYug407Nkl/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-superhuman-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1PLx5WcM5aCFpmJzqRnrQHStu4mnrn1Z1/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-webflow-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1h5NcZnbghzg2D8KQPpYtcRTxiSf4NU9L/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r06-webflow-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1Yi4K1hgVpaVg5V8Q9lQ--Qm5NNz7lu5r/view) | doc 27 (rodada 6) |
| 2026-10-24 | `r07-a24-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1RaRtYdDMDAF0iYBTc2CmaBMVIgzrK8da/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-a24-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1wIOPlp9fKJ9u0HksFxvG18jS1TRlhMmW/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-acne-studios-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1LQwWEihl24EhWryD3A-JcgmMNAGOJFzp/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-acne-studios-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1NOBsNZ0NNXLoPvNPTEtHfZJsxgd_-tIk/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-farm-rio-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1X14PiFdxmEhIDIZ58J1huMVMtS0LSPdF/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-farm-rio-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1eMbCQDH4KVVeYceA-0BfMbAoSV2vcS_5/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-hermes-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1Uuti9O_C6TJPdATFTpeqIm1xZyTCX0E2/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-hermes-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/180ZraitZM-LIzMf5r8oTjDEYaneZ0V8D/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-louvre-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1FDON1N4kpDRfIxHyFj-AwPqnMJu1xEj-/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-louvre-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1dMmIXU58xcRg4J_HLdXn586EnIBbIoEV/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-masp-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1_uCNxhXLgIL-i8LqcOnVkP7bS14hbc96/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-masp-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/10JGbYcGBK9lm_7k2OrdLk2l4fCjUgrVh/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-met-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1pmuo7943ZcpSGIJiU8rDRXzUEnAggQMV/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-met-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1m-MTo0cr-ZQHMXRtF0cOyGTLcDbwhqse/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-moma-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1wzunNrJbyNvhuaFJA6i4EVXC_qO8EOxL/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-moma-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1B3a73QrujzbTCFmLPmutEtgeEBHfJknt/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-pentagram-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/10owAehTe-Xr4G6XauTUMutazIO8QMkFK/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-pentagram-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1Lhk7ia5C3w3Q9_Q9LiaBk37I4Xi1kTwY/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-rijksmuseum-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1MrKGFumSvLyf_U6UiMWP0vX9W75EzQIi/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-rijksmuseum-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/11NOkjDNtBWxCNah8rt9sbS2oT4RZR4zv/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-serpentine-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1wreCicY42ZzNlBycwOC4Z4awGRuRSOaD/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-serpentine-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1DHm9q8Wxd_8DC9OiYs3UM13OdxHGVxpu/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-tate-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1ck61VKlnEMLi6zGevqnFLblMzf7shZSd/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-tate-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1ihtXWl5C7MgCVTiKoeP4-4fJ0H_a1iDS/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-vogue-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1a3KbAvpTTUcCXdMQ2TOTIpkXgOH4zyQv/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r07-vogue-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1PmPFfjK927l2fVZQw1AmRAUQ-9EUwq1w/view) | doc 29 (rodada 7) |
| 2026-10-24 | `r08-mailchimp-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1DzvbRjwtj1vagzpgcesyWdfJYbPC-h_8/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-mailchimp-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1WTHQqIcDFk-oUmbPKOBlEmrEL3xnuWGj/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-duolingo-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1-QNwoPdPCmXn6_cCkZ_cv5voLs0W8Yle/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-duolingo-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1oBC9rHjqydmqD0VEXX0ejjR0Fq7lV0ZK/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-headspace-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/12Mcpz6BVCN3N9fMmKksvIf7ly01pWXgQ/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-headspace-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/13ZtsRZlUdzCrdzZLr0bd4bbvnkW6ffMy/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-monzo-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1UwY5SW09RnmUhCQNGGTVhDSTeoI1fZh7/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-monzo-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1zMn1WzoX3whKSuQZGhhZ4EwW1Hi-wO21/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-wise-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1FirsRG_Na8F4o7A0jqcM7UzT3WN4B58Y/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-wise-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/14iEGT5Ep7ROUU9RoTRzI8U_-AYiG5uCE/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-cocacola-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1Fe5rjLQKGkD_yjHsG_7--gC2fD6vzs8l/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-cocacola-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1yjmBggDXc_6geIrztOuOf2tIjGT5xDe8/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-ai-studio-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1ihpvZcwQa3n3198EbpC67YjmMGVa8Vdy/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-ai-studio-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1ltYm79DmsCQr1lNY5EwMAQAWsukShUlw/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-recraft-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/11ritybwbB4tHiT6rikqkOhB-zvgeztlV/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-recraft-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1drOTsCx7bWY29VMN68PqHKDEzOHDlyzP/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-midjourney-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1MfQ9D0s7pgL_uh2ip80wt2wBT_vo0cnK/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-midjourney-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/14rw3Ndia_jYeVTQH9q7rt_x1-u18so_v/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-krea-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/14yPvobXL8zxk-hmGZberBtPzM82aTn92/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-krea-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1B2ZRvGJVnOb-eX_il4XE7mBvozGiv07v/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-kittl-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/10QlDbjzVnq3xhqniCh3N0O7tr8fHTtnM/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-kittl-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1Ckgfvcl8N9HuDIBCOHTUifgWTNmd8LQ0/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-spline-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1lCmYfBPV2d9bp0ome_cj4xxv3l0Seyfk/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-vectorizer-desktop-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1Xadh8_yVSKKElx7jIpJmWjcCYhge9dRm/view) | doc 32 (rodada 8) |
| 2026-10-24 | `r08-app-vectorizer-375-2026-10-24.png` | `capturas` | [abrir](https://drive.google.com/file/d/1G0P1_YTkNHN9Gb8ZSo8M4BhaIwUb8eoW/view) | doc 32 (rodada 8) |
