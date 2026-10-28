# DOIZ — catálogo e dados do cliente (Zombee Agents)

> Pastas de dados do caso DOIZ Life: índice de 234 casas de aluguel de temporada, espelho local do Drive e arquivos temporários de extração (fotos, mapas, HTML).

Atualizado em 2026-10-20. Fonte: listagem das pastas, índice de casas e MDs do treinamento (somente leitura; nenhuma foto aberta).

## Resumo

- **DOIZ Life** (`doiz.life`, Instagram `@doiz.life`) é uma plataforma de **aluguel de casas de luxo/temporada no Nordeste**. É caso nomeado de cliente da Sintetica, treinado para o agente SDR de WhatsApp (ver `zombee-agente.md`).
- Este material é a **base de conhecimento do agente**: por casa, 3 documentos + pasta de fotos, e um **índice de texto** (`00 - Indice de casas (agente).txt`) que o fluxo baixa e lê a cada mensagem.
- `C:\dev\Zombee Agents\DOIZ` é a **pasta sincronizada com o Google Drive** ("Meu laptop > DOIZ"); `C:\dev\_doiz_midia_tmp` é a **área temporária** de extração (fora de qualquer repositório).
- Não é repositório Git; os scripts que produzem tudo isto estão em `C:\dev\VELUNA-wt-main\agents\zombee\test-runs\DOIZ-Treinamento\scripts`.

## Status

- **FEITO:** 234 casas do site (6 páginas de localidade) mais a casa 513 (Barrinha de Baixo, que só existe no Instagram; pasta Mídia vazia). Docs 01/02/03 e fotos de todas, conferidos (702 de 702 IDs, fotos por contagem/nome/MD5 em 12/10). Busca de anúncios de terceiros feita nas 80 casas que faltavam; 18 pesquisas de localidade refeitas; Instagram varrido (248 posts, 247 lidos em 09/10).
- **FEITO:** índice de casas gerado em 14/10/2026 (234 casas, 104.457 bytes; 231 parceiras e 3 exclusivas), enviado pela sincronização do Drive e testado por download anônimo.
- **EM ANDAMENTO:** nada executável pendente no treinamento. Ficam decisões do Gabriel (RETOMADA 5-F) e avisos à DOIZ (5-E).
- **PLANO:** pedir à DOIZ o pino exato de dezenas de casas (`PINOS_PARA_DOIZ.md`); localizar fotos da casa 513 e das com poucas fotos; atualizar o índice (`gerar_indice.py`) quando algo mudar.
- **Observação sobre o disco:** a pasta `DOIZ` tem 237 entradas (as pastas das casas, `_Localidades`, `_versoes-antigas` e o índice). `_doiz_midia_tmp` ainda guarda 234 JSONs `*-fotos.json`, geo-cache e scripts pontuais `regNNN.py`, mas `_folhas` está vazia e `_html` tem só 4 arquivos; as fotos temporárias já foram apagadas após verificação.

## Negócio e pessoas

- **Cliente:** DOIZ Life. Modelo: casas **parceiras** (dono particular; data e horário dependem de confirmação com o proprietário) e **exclusivas** (da própria DOIZ). Bio do Instagram: "O jeito inteligente & agradável de alugar uma casa de luxo no Nordeste".
- **Distribuição das casas (índice):** Preá-CE 76 · Santo André-BA 14 · Trancoso-BA 80 · Arraial d'Ajuda-BA 37 · Praia do Forte-BA 4 · Outros 23 (Jericoacoara, Barrinha, Maraú, Uruçuca, Pipa, Búzios, Paraty, Chapada dos Veadeiros, Tiradentes, Itarema etc.). Exclusivas: Botanik Preá, Vila Maya, Casa Life Maraú 516.
- **Pessoas:** Gabriel conduziu o treinamento e é o contato da Sintetica. Quem é o responsável da DOIZ não aparece nos MDs lidos: **não identificado**. A conta do Drive usada é do Gabriel.
- Os leads/hóspedes que conversam no WhatsApp são dado pessoal e **não** estão nestas pastas (a regra do projeto proíbe versionar transcrição e CSV de log).

## Stack e infraestrutura

- Google Drive para computador (sincronia local), Google Docs como formato dos documentos, conector de Drive do agente (limitado: não edita texto de doc existente; recria e move o antigo para `_versoes-antigas`).
- Python (urllib, Pillow no venv `C:\dev\_doiz_midia_tmp\venv`): extração do site (Webflow), conversão e validação de fotos, folhas de contato 3x3, duplicatas por dHash, resolução de links de mapa, OpenStreetMap (Nominatim + Overpass, com cache por coordenada).
- O índice é arquivo de **texto** (não Google Doc), público por link, lido por Function no Sim Studio.

## Estrutura do repositório

Não é repositório. Estrutura em disco:

- `C:\dev\Zombee Agents\DOIZ\00 - Indice de casas (agente).txt` — índice (cabeçalho explicativo, seções por localidade, uma linha `CASA <código> | NOME= | LOCAL= | TIPO= | PESSOAS= | QUARTOS= | BANHEIROS= | DESTAQUES= | DOC01= | DOC02= | DOC03= | MIDIA= | FOTOS=`).
- `...\DOIZ\<Nome da casa> - <código>\Informações\` (docs 01 Informações, 02 Análise e experiência, 03 Pesquisa de público e localização) e `...\Mídia\` (01.jpg, 02.jpg...; a 01 é a capa do site).
- `...\DOIZ\_Localidades\` (1 doc por destino) e `...\DOIZ\_versoes-antigas\` (docs substituídos).
- `C:\dev\_doiz_midia_tmp\` — `<casa>-fotos.json` (por foto: ordem, arquivo, URL de origem no CDN do site, formato, resolução, `baixa_resolucao`, erro), `_geo_<lat>_<lng>.json` (cache OSM), `_html\`, `_folhas\`, `_json\`, `links_site.txt`, scripts `regNNN.py` de registro por casa, `venv\`.

## Como funciona (glossário)

- **CASA <código>:** identificador interno (não é o que o cliente diz; o agente acha a casa pelo NOME).
- **TIPO:** `PARCEIRA` ou `EXCLUSIVA`. **PESSOAS `n/i`:** site não informa capacidade (101 casas).
- **DOC01/02/03, MIDIA, FOTOS:** IDs do Drive e contagem real de fotos (13 casas têm menos fotos que o site, por remoção de duplicatas).
- **Rotina de treinamento por casa:** extrair do site → baixar/validar fotos → folhas de contato → resolver mapa → OpenStreetMap → escrever os 3 docs → subir mídia → conferir MD5 → apagar a pasta temporária.
- **Pino de mapa:** em muitas casas o link do site marca cidade/praia/bairro, não o imóvel. O agente não usa distância ao mar desse pino como fato e, se o cliente pedir endereço exato, avisa que um atendente entrará em contato.
- **Fonte de verdade em conflito:** site > Instagram da DOIZ (comparar e avisar divergência) > anúncios de terceiros (só "parece ser", nunca fato).

## Conexões com outros projetos da Sintetica

- **Agente Zombee (DOIZ-SDR):** consome o índice (URL de texto) e os docs 01/02/03 e a pasta Mídia via Drive; ver `zombee-agente.md`.
- **Zombee-Plataforma:** destino previsto para a telemetria do SDR; ainda sem ligação.
- **Prompt-Lens / Finder:** não usados aqui. Nenhuma relação com Máquina de Vendas além do agente.

## Ativos reutilizáveis

- Scripts de extração/validação de fotos, folhas de contato, mapa e OSM (genéricos para qualquer catálogo de imóveis em site Webflow).
- Formato do índice de texto servido por URL, com `gerar_indice.py`.
- Procedimento de recriação de Google Doc via conector e de verificação MD5 do upload.
- Pesquisas de localidade e posts do Instagram por casa (`INSTAGRAM-DOIZ.md`).

## Riscos, dívidas e pendências

1. **Direitos autorais de fotos**: as fotos são mídia de terceiros (site/donos); a regra do projeto proíbe versionar mídia. Manter fora de Git.
2. **Índice grande** (~35 mil tokens por mensagem): filtrar por região antes do leitor, se pesar.
3. **Cota de download anônimo do Drive** pode devolver HTML; o bloco trata como "índice indisponível" e o atendimento não recomenda casa.
4. Dados que envelhecem (preço, disponibilidade, nome de casa/condomínio, links de mapa): índice precisa ser regenerado; não há rotina automática.
5. Casas com pino genérico/sem link e poucas fotos; casa 513 sem mídia.
6. Dependência de uma conta Google pessoal do Gabriel e do app Drive para computador.
7. Dois nomes de pasta inconsistentes (ex.: pasta "Casa Rosada" sem prefixo "Casa Life"); tratar com cuidado em scripts.
8. Nenhum dado pessoal de hóspede aqui; manter assim.

## Onde ler mais

- `C:\dev\Zombee Agents\DOIZ\00 - Indice de casas (agente).txt` (cabeçalho)
- `C:\dev\VELUNA-wt-main\agents\zombee\test-runs\DOIZ-Treinamento\RETOMADA.md`, `README.md`, `EXECUCAO.md`, `INSTAGRAM-DOIZ.md`, `PINOS_PARA_DOIZ.md`
- `C:\dev\VELUNA-wt-main\agents\zombee\test-runs\DOIZ-SDR\BRIEFING.md` e `EXECUCAO.md`
- `C:\dev\VELUNA\multi_agent_continuity\03_ZOMBEE.md` (seção 8: padrão de treinamento DOIZ)
- `C:\dev\_doiz_midia_tmp\links_site.txt` (apenas URLs do site)
