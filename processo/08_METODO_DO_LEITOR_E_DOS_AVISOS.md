# Método do leitor e dos avisos repetidos (fonte única, palavras do Gabriel, 01/11/2026)

> **Este MD não cria regra.** Tudo abaixo é do Gabriel, com a frase dele (R13). Quem copiar este método para outro lugar (BASE do agente, Supabase, programas, memória dos bots) copia daqui, sem acrescentar proibição.

## 1. O método do leitor (o que ele definiu)
- **O leitor lê e entrega o exato.** A leitura pesada (repositório, banco de dados, Spider, índices, texto, arquivos) vai para a **CLI do Cursor**, para os **workers de IA gratuitos pelo navegador** (DeepSeek, GPT, Grok etc.) e para a **API do Gemini** quando a busca for por sentido ou sintaxe. Frase dele: *"a leitura de banco do CLI não é só pra mandar resumo, é pra mandar o arquivo exato, link exato, caminho exato, etc, ele faz já a leitura do repositório, dos índices e envia pro agente só o que ele precisa pra trabalhar"*.
- **O agente repassa o exato.** *"o agente manda também pros próximos Diretores, Gerentes, etc, só o que eles precisam também, deixando eles fazerem o processamento pesado pois ele já deu MUITO contexto para cada um, o índice exato de arquivos e links e o que mais precisa ler, quais toolkits e scripts e máquinas e VMs e workers e etc etc etc usar, quais regras seguir, tudo"*.
- **Leitura volumosa não fica na conversa do Vega.** Repositório, banco, Spider e leituras que gastam muito token vão para o leitor (CLI do Cursor, DeepSeek no navegador como worker, API do Gemini para busca por sentido), conforme L6, L7 e L8 de `05_METODO_DE_EFICIENCIA.md`.
- **Modelos e esforço (01/11):** Vega e Edwin em Haiku 5.5 médio; Distilla em Sonnet 5.5 médio; Spider em Sonnet 5.5 baixo; estrategista (`consultar_opus`) em Opus 5.5 baixo; scout e worker em Haiku baixo.
- *"PRECISA REALMENTE SEGUIR ESSE MÉTODO"*.

## 2. Como ele quer que isto chegue aos agentes
*"precisa avisar um milhão de vezes a mesma coisa se não nenhum agente obedece, se não for explicado para ele toda hora, ele desobedece."* Por isso o método e as regras (Standard Processes, `06` e `07`, eficiência da CLI do Cursor, dos workers de IA gratuitos e da API do Gemini) ficam: no cache e na BASE do agente; em todos os MDs do repositório; no Supabase (prompt com todas as regras como texto, enviado junto de todo envio das tabelas); dentro dos programas; na memória do Grok Bot; na memória de cada agente do painel.

## 3. O que cada superfície leva
Um bloco curto fixo, igual em todas: o texto da seção 1 (método do leitor) + a lista de regras de `06_REGRAS_DO_GABRIEL_NA_INTEGRA.md` e `07_ORIENTACOES_DO_GABRIEL.md` + o ponteiro para este arquivo. O texto canônico para colar está em `docs/integracoes/aviso-do-metodo.txt`.

Detalhe completo, com tudo que está montado (Edwin, cache, Despachante, memória, Spider): `09_METODO_COMPLETO_DE_EFICIENCIA.md`.
