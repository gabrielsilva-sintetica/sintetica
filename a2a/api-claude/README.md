# api-claude: camadas de modelos com cache de prompt (protótipo de referência)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

> Protótipo que prova a estrutura de três camadas e o cache de prompt com a API real. **Não é o painel**: é a referência de como o painel vai chamar o Claude. Verificado em 2026-10-28.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `camadas.mjs` | Define as camadas (modelo, esforço, limite de saída, papel), monta a base cacheável e faz a chamada padrão com cálculo de custo |
| `testar-camadas.mjs` | Teste de ponta a ponta: batedor → operário → gerente, mais prova de cache |
| `resultado-ultimo-teste.json` | Resultado do último teste (tokens, cache, custo, trechos das respostas). Sem segredos |
| `REGISTRO_DE_CHAVES.md` | Registro de workspace, chaves, limites e onde cada chave vive (o valor fica no cofre do painel) |
| `package.json` | SDK oficial `@anthropic-ai/sdk` e `zod` v4 (o auxiliar de saída estruturada do SDK exige zod 4) |
Conexões: lê `CLAUDE.md`, `processo/01–03` e `contexto/MESTRE_CONTEXTO_SINTETICA.md` da raiz (a base cacheável) e `.env.local` da raiz (chave, ignorada pelo Git).

## As três camadas
| Camada | Modelo | Esforço | Uso |
|---|---|---|---|
| **batedor** | `claude-haiku-5-5` | low | Leitura e pesquisa em massa; **sempre devolve resposta estruturada** (JSON validado por esquema) para a camada acima |
| **operário** | `claude-sonnet-5-5` | medium | Ler repositórios e treinamentos, buscar arquivos, depurar |
| **gerente** | `claude-opus-5-5` | high | Gestão de tarefas, controle central, debugging difícil, estratégia e planos de execução |
**A escolha do modelo é feita no código, não pela chave.** Uma chave serve para qualquer modelo; por isso há **uma chave por ambiente**, não uma por modelo.

## Cache de prompt (como está montado)
- `system` = [**BASE** (regras + contexto da empresa, ~13,7 mil tokens, idêntica em toda chamada) com ponto de cache] + [**PAPEL** da camada com ponto de cache]; a pergunta, que varia, vai por último, **sem** ponto de cache.
- Nada que varia (data, hora, id, usuário) entra na base: qualquer byte diferente invalida tudo o que vem depois.
- O cache é **por modelo** (cada camada escreve o seu) e **por workspace**: todo o tráfego do painel deve passar pelo **mesmo workspace** para compartilhar o cache.
- Duração padrão de 5 minutos. Para uso espaçado do painel, avaliar a duração de 1 hora (a escrita custa mais) depois de medir.
- Escrita de cache custa 1,25x a entrada; leitura custa 0,1x. Tamanho mínimo cacheável nesses modelos: 512 tokens.

## Resultado do teste (2026-10-28)
| Chamada | Modelo | Cache | Custo (US$) |
|---|---|---|---|
| 1 batedor, saída estruturada | Haiku 5.5 | escreveu 14.275 | 0,0037 |
| 2 operário | Sonnet 5.5 | **leu 13.751** | 0,0144 |
| 3 gerente (plano) | Opus 5.5 | **leu 13.754** | 0,0567 |
| 4–6 pergunta curta em cada camada | os três | **leu ~13,7 mil nos 3** | 0,0002 / 0,0041 / 0,0095 |
- Cache acertou **3 de 3**; sem falhas. Custo do teste ≈ US$ 0,09 (a primeira rodada, com falha no Haiku por incompatibilidade do `zod` 3, custou ≈ US$ 0,16 e provou Sonnet e Opus). O Console mostrou o crédito caindo de US$ 100,00 para US$ 99,77.
- Qualidade: o Haiku devolveu JSON válido (8 clientes, 9 divergências, 10 lacunas); o Sonnet marcou o que não pôde verificar; o Opus entregou plano em frentes com arquivos e critério de aceite.

## Como rodar
```bash
cd a2a/api-claude
npm install
npm run testar        # usa a chave de ../../.env.local; gasta poucos centavos
```

## O que falta para o painel
- Funções (tool use) do agente e confirmação humana nas que alteram algo.
- Streaming para o navegador; registro de uso/custo por chamada no painel.
- Chave `painel-prod` no Fly (ver `REGISTRO_DE_CHAVES.md`).
- Decidir a arquitetura (opção A, B ou C em `../03_api_claude_como_configurar.md`).
