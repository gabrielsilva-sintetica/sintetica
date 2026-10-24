# Drive — onde ficam os arquivos pesados deste repositório

Tudo que **não** vai para o Git (mídia, capturas de tela, componentes grandes, pacotes e exportações pesadas) fica no
Google Drive da conta **silva.gab.music539@gmail.com** (a mesma de "SINTETICA SOLUTIONS", "Processos K2CON"…), na pasta:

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
   site alheio (como o `webstar_raw/` local), fontes pagas, imagens de banco. Captura de tela de site público para estudo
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
