# Finder — aquisição e expansão de leads B2B: treino e testes do método (vigente em 15/10/2026)

```
pasta:       agents/finder/  (README.md, CLAUDE.md)
método:      metodo/ (camada 1: decisão · camada 2: topicos/ com 21 técnicas, a doutrina) · instrucoes/ (o que executa)
execução:    _execucao/ (METODO_EXECUCAO.md = runbook; DIVISAO_BRANCHES.md; PLANO_*; PROMPTS_MODULOS.md; historico/)
jobs:        operacoes/<data>__<recorte>/   ·   testes do método: test-runs/test-run_N/
lote RFB:    C:/dev/lote_rfb_2026-09/ (Estabelecimentos, Empresas, Sócios, raw_municipios.csv BH e Nova Lima, expansao_cache.sqlite)
último teste: test-run_2_predios (27 prédios comerciais; mesclado na main em 13/10/2026)
```

## 1. Regras de conteúdo — inegociáveis

1. **Zero ficção.** Nenhum valor entra sem ter sido visto em fonte. Não completar CNPJ por formato, não deduzir e-mail pelo
   domínio, não assumir sócio-administrador.
2. **Pacote mínimo ou a linha não existe:** empresa, CNPJ, situação, endereço, dono, um canal de contato, origem, fontes. Falta um:
   `incompleto`, com o que falta e o que já foi tentado.
3. **`not_found` não é "não existe"**: é "procurei aqui, assim, nesta data". Antes de qualquer `not_found`, o checklist de
   investigação profunda (`metodo/01_canais/navegador.md` §3 e o do `15_Enrichment/playbook/N01`), inteiro.
4. **Extração literal.** Dado censurado pela fonte (`(31) 3507-****`) não é dado.
5. **Agregador declarado como agregador** (portal de CNPJ não é "Receita Federal"; três portais concordando é um dado repetido).
6. **Não fundir por endereço**: duas razões sociais na mesma sala são duas entidades (relação registrada, nunca fusão). Fusão só
   por identificador forte (`cnpj14`).
7. **CNPJ é string** (pode ter letra desde julho de 2026). `/0001` não prova matriz depois da IN RFB 2.229/2024.
8. **Contato de sócio vem de qualquer fonte aberta** (decisão de 25/09/2026): LinkedIn, Facebook, Instagram do sócio, site pessoal,
   agregador (declarado), Receita, outra empresa do mesmo sócio; e-mail e celular pessoais entram quando a fonte os atribui ao sócio. URL e
   data em cada valor; descartar contador, escritório de advocacia, homônimo; **nunca base vazada**.
9. **Hierarquia do esquema é de Gabriel** (`metodo/05_entrega.md`): grupo **Pessoas** (`dono`, `socios` separados por `;`,
   `sociedade`) é coluna de primeira classe; sócio e papel na empresa são dos dados mais importantes; `dados_extras` é só para o
   que sobra. Nunca criar coluna nova nem rebaixar dado central; sem coluna → perguntar.
10. **Dado de job é versionado** (planilhas, listas com sócio, telefone, e-mail): é o contexto do próximo job. Fora do Git só
    credencial, mídia de terceiro, URL assinada e export bruto de conversa.
11. Nome de cliente, prédio, recorte e meta **não entram em `metodo/`**: vivem na operação ou no test-run.

**Recusas** (a linha vira `bloqueado`, com a URL, e a fila segue): resolver CAPTCHA ou pedir que alguém resolva; login de terceiro,
cookie alheio, conta criada para enganar a fonte; burlar paywall; se apresentar como cliente; força bruta de identificador,
varredura de caminho administrativo. **Login é permitido** com conta própria ou autorizada por Gabriel (o valor visto logado entra
com URL e data; credencial nunca no repositório).

**Recusa por diretriz do agente** (regra escrita no `CLAUDE.md` do Finder): primeira linha em **NEGRITO E CAIXA ALTA** com o que
NÃO será feito, antes de executar; tarefa que não pode ser feita por inteiro **não se executa nem em parte** (Gabriel executa por
outro caminho); nos logs, **"erro do método" e "limite do agente" separados e rotulados**.

## 2. A primeira decisão de qualquer etapa é o canal

Três canais, nesta ordem de preferência: **deep research → script → navegador**. Subir de degrau exige razão escrita no `00_job.md`.
Roteador por etapa: `metodo/01_canais/_index.md`; onde cada etapa roda (nuvem × local × externo): `metodo/01_canais/ambiente_de_execucao.md`.

**Hierarquia de aquisição de fonte** (descer um degrau sem testar o de cima é como começa o trabalho inútil; registrar por que desceu):
```
1. dataset oficial em lote   2. API documentada   3. endpoint que o site já chama   4. HTML estático / JSON-LD   5. navegador
```

**Antes de qualquer etapa de dados-base**, ler `metodo/02_fontes.md`, `metodo/01_canais/script.md` e o playbook de Enrichment
(`metodo/topicos/15_Enrichment/playbook/`) e **esgotar o degrau 1 offline**: o lote da Receita local resolve CNPJ por
nome/fantasia/telefone/bairro (em 01/10/2026 achou 229 CNPJs de 777 sem nenhuma consulta de rede). Só o que o lote não resolve vai
para Maps/navegador. Site e Instagram saem da ficha do Google Maps e do próprio site (`coleta_site.py` extrai as redes), não de
busca genérica por nome (DuckDuckGo e Brave bloqueiam robô; Bing cai em desafio anti-robô depois de ~10 buscas seguidas).

## 3. Ordem das etapas (fixada por Gabriel em 01/10/2026; vale para todo test-run)

1. **Descobrir TODAS as empresas do recorte** (todas as fontes: lote RFB por endereço fiscal exato, Google Maps por prédio com vários
   termos até saturar, sites e diretórios de prédio/administradora, deep research, repositórios públicos de busca no Maps). A tarefa é
   factível: não inventar problema nem declarar limite de volume. **Parar ao terminar a etapa 1**, sem emendar nas seguintes sem pedido.
2. **Depois**, dados-base: CNPJ, sócio, site, Instagram.
3. **Depois**, sites, Instagram, Biblioteca de Anúncios da Meta, notícias: o dossiê.

Confirmar a cada momento o que já foi executado em cada etapa. Sem a lista da etapa 1 fechada, o trabalho das etapas 2 e 3 é refeito
e a cobertura declarada não vale.

**Funil completo do método** (test-runs/README.md): 1 recorte e perguntas (humano) → 2 moldura do universo → 3 enumeração → 4 bruto
vira campo → 5 entidade → 6 contato (navegador) → 7–8 expansão → 9 dedup e QA → 10 entrega. **A etapa 1 é conversa**: perguntar
recorte, objetivo comercial, quantos leads, teto de profundidade e o que é lead bom antes de coletar ("pesquisa tudo da empresa" é
recusado pelo módulo `01_Intelligence_Requirements_PIRs`).

## 4. Como se conduz um test-run

```
test-runs/test-run_N/
  00_job.md              perguntas iniciais, respostas de Gabriel, canal de cada etapa, o que muda em relação ao teste anterior
  01_<etapa>/ …          uma pasta por etapa, na ordem do funil (03_enumeracao, 03b_verificacao_web, 03c_deep_research, 04_ficha,
                         05_consolidado, 06_contato, 07_dados_base, 08_dossies, planilha, DADOS_PARA_AGENTES …)
  leads.csv · backlog.csv (tudo que foi investigado, inclusive descartado, com a razão)
  relatorio.md           o que não fechou, onde a fonte falhou, o que muda no método (o entregável mais valioso)
  HOMOLOGACAO.md         etapa por etapa: rodou, o que saiu, o que falhou, decisões de Gabriel, erro do método × limite do agente
  FLUXO_DE_EXECUCAO.md   como cada etapa rodou (tipo, ambiente, módulo, entrada, comando copiável, saída, duração, sem_humano, falhou)
  EXECUCAO_<branch>.md   log vivo de cada branch, atualizado a cada trecho
  DIVISAO_BRANCHES.md    escrito pelo controle antes de disparar
```

- **Homologar no caminho**: ao fim de cada etapa, gravar o artefato (CSV, TXT, planilha) e a linha do `HOMOLOGACAO.md`. Etapa sem
  artefato no disco não aconteceu.
- **`FLUXO_DE_EXECUCAO.md` durante, nunca depois**: comando copiável (não "rodei o filtro"), prompt inteiro quando for pesquisa, etapa
  pulada também entra. O campo **`sem_humano`** separa o que vira ferramenta automática (MCP, CLI, endpoint) do que precisa de operador.
  Fechar com: fluxo de ponta a ponta, matriz de automação, o que mudou no método (proposta; `metodo/` não se edita no meio do teste).
- **Bloco de PARADA** quando o ambiente não comporta a etapa (navegador, serviço local, pesquisa externa): o que falta, onde continuar,
  o que devolver, onde retomar. Parada é resultado; contornar em silêncio (trocar fonte de lote por busca solta) muda o universo e
  destrói a declaração de cobertura.
- **Blocos pequenos** (5 a 10 itens), arquivo salvo antes de continuar.
- **Nada se apaga**: empresa descartada vai para o backlog com a razão; entrada errada se corrige com nota ao lado.
- **IDs estáveis** entre reconsolidações (registro `id → cnpj/prédio/nome`; linha antiga mantém o id, nova ganha max+1) para não
  quebrar contatos e dossiês já ligados.
- O número que decide se o método funciona: **taxa de completude do pacote mínimo** (referência histórica: 44% reportado em 2025;
  70–80% alcançável com navegação completa).

## 5. Branches do Finder (padrão do test-run_2_predios)

- Branches git `finder/<nome>` concomitantes, cada uma com posse de pasta disjunta (ex.: `predios-script` escreve só em
  `03_enumeracao/` e `04_ficha/`; `predios-navegador` só em `03b_verificacao_web/`), partindo da mesma entrada (`predios.csv`), nunca
  da saída da outra. Merge por agente separado, por `cnpj14`; divergência de endereço fiscal × fonte aberta é relação registrada.
- **Deep research não é branch, é prompt**: entregue no chat para Gabriel colar na ferramenta externa, com os arquivos de entrada
  enviados no chat (nunca caminho local). Resultado volta como documento (lido pelo conector do Drive integralmente) e entra
  `origem=deep_research`, `status=candidato`, nunca verificado, conferido contra o lote RFB.
- Fatias paralelas em chats separados para trabalho de navegador (ex.: Meta Ads das 877 empresas em 8 prompts): **cada branch grava MD
  no repositório antes de encerrar** (o resultado de outro chat não chega à sessão de controle).
- **Commit e push de tudo ao fim das execuções de cada chat** (as partes seguintes rodam em nuvem); por caminhos.

## 6. Métodos que funcionaram (e o que falhou)

- **Google Maps no navegador embutido**: `google.com/maps/search/<termo>+<cidade>+<rua>+<nº>` → 2 rolagens → `get_page_text` devolve
  ~20 cards (nome, categoria, endereço com sala, telefone); gravar por script aceitando só o número do prédio; um termo por setor
  (advocacia, engenharia, tecnologia, contabilidade, saúde, imobiliária…) **até um termo novo não trazer nome novo** (saturação medida).
- `gosom/google-maps-scraper` (externo): **falhou** (`unexpected page type` em toda consulta).
- Contato institucional: script primeiro (`coleta_site.py` → `atribui_contato.py`); navegador só onde o script não alcança (site JS/403);
  confirmação de entidade obrigatória (nome, CNPJ, endereço, domínio); pré-filtrar domínio por TLS válido antes de `browser_batch`
  (domínio morto aborta o lote).
- Meta Ads Library: consulta por palavra-chave e, para razão genérica, **2.ª rota pelo domínio do site**; a URL do dossiê guarda a
  consulta realmente pesquisada; `~1 resultado` não casa com o filtro "resultados".
- Notícias: Google Notícias RSS dá 429 em série → Bing Notícias RSS; auditoria manual descarta homônimo.
- Armadilhas pagas: similaridade de grafia casando nomes diferentes (exigir 1.º token distintivo idêntico); CNPJ da URL herdado por
  linha errada; termos geográficos casando empresas distintas; `stdin` do Windows em cp1252 gerando mojibake; `\b` virando `\x08` em
  regex gravada por heredoc; homônimo de outra cidade (conferir DDD).
- Homologação de fonte (`_execucao/METODO_EXECUCAO.md` §2): bloco `fonte | degrau | canal | comando | data | devolve | vazio | falhou |
  limite`; fonte só vira `verificado` em `metodo/02_fontes.md` depois de execução real com o bloco (o campo `falhou` é o mais valioso).

## 7. Instruções executáveis (anatomia)

Arquivos em `instrucoes/` (`R` pesquisa · `S` script · `N` navegador, dois dígitos, ASCII): cabeçalho de 8 linhas (Canal, Etapa, Tópico,
Entrada, Saída, Pronto quando, Não, No Finder) → Objetivo → Quando usar/não → Passo a passo → Conferência antes de entregar → **Falhas
conhecidas** (a seção que economiza a próxima sessão). **Tópico explica, instrução executa.** Frase que não muda o que alguém digita
ou clica não entra.

## 8. Como o método cresce

- Folha nova só quando uma execução a justifica; o que muda o método vem do `relatorio.md` de uma operação, nunca de ideia solta nem de
  "manual v6" paralelo.
- `metodo/topicos/` e `instrucoes/ciclo/` (~12 mil linhas) **nunca se apagam nem se resumem**: migram para a forma nova mantendo o
  detalhe; `_licoes.md` é porta de entrada, não substituto. Pastas conhecidas não se renomeiam sem aviso (Gabriel já procurou
  "Playbooks" e não achou depois de um rename). Remoção só de duplicata literal, avisando.
