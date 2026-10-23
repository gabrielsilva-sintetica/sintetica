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
