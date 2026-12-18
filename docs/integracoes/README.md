# docs/integracoes/

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

**Toda conexão externa tem um MD aqui.** Um arquivo por conexão (API, MCP ou CLI), escrito pela branch que cria a conexão. Os valores dos segredos ficam no cofre do painel (`painel.acessos`, `a2a acesso`) e nos `.env`; aqui vão os nomes das variáveis (ver `docs/ambiente/ENV_E_CHAVES.md`).

## O que cada MD traz
1. O que é a conexão e para que o painel a usa.
2. Conta e organização usadas (qual conta; o acesso dela fica no cofre do painel).
3. Variáveis e onde o segredo vive (nome da variável ou `connections.secret_name`).
4. Como testar que está funcionando e como revogar.
5. Limites e custo (cota, teto) e o que quebra se a conexão cair.

## Arquivos (estado após o merge da B8, B11 e B12)
| Conexão / assunto | MD | Branch que escreveu |
|---|---|---|
| Supabase (projeto, chaves por nome, Vault, formato de chamada das funções) | `supabase.md` | A2 |
| **Como preencher e ler o banco** (referência única: tabelas, convenções, coleções, buckets, migrations, erros) | `supabase-guia-de-uso.md` | P2 |
| API do Claude (agente do chat, cache, teto de custo) | `agente.md` | A4 |
| Custo da API do Claude: causas de conversa fria, núcleo de ferramentas e o que vai para a VPS | `custo-da-api-e-vps.md` | MET |
| VPS: 2ª rodada de eficiência e catálogo de softwares para criar ou instalar (com o chat responsável de cada um) | `vps-catalogo-de-softwares.md` | MET |
| API REST e SSE do painel (`painel-api`) | `painel-api.md` | A3 |
| Interface web (BFF em Next.js, login, tempo real) | `painel-web.md` | A5 |
| Ativos visuais do painel (`apps/painel/public/painel/`) | `assets-painel.md` | A6 |
| Clientes, CRM e rotinas do Vega (tabelas, rotas, ferramentas, carga de dados, Drive) | `clientes-crm.md` | C2 |
| BrasilAPI, Receita Federal por CNPJ (grátis, sem chave; roda dentro de Clientes e CRM) | `brasilapi.md` | Clientes |
| Edwin, o gravador de bordo (gravação longa, Diretor e Workers transcrevendo, blocos de ação) | `edwin.md` | Edwin |
| WhatsApp dos sócios: importação de conversas, ingestão ao vivo (Periskope, Zombee, webhook), métricas comerciais e ferramentas do Vega | `painel-whatsapp.md` | C3 |
| Pesquisa dos clientes: integrações, campos e rotinas propostos (proposta, não implementado) | `clientes-pesquisa-oportunidades.md` | C2g |
| Grok Bot / CLI `a2a` (direto no Supabase por funções) | `grokbot.md` | A7, P2 |
| Colab (runner na VM, jobs, logs no GitHub) | `colab.md` | B4 |
| Cursor Cloud Agents (delegação por packet) | `cursor.md` | B5 |
| Google Drive (conector, pasta raiz isolada) | `drive.md` | B6 |
| Chat do painel (interface) | `painel-chat.md` | B1 |
| Projetos, tarefas, agentes e execuções ao vivo (interface) | `painel-tarefas.md` | B2 |
| Telas de operação: Colab, continuidade, conexões, custos (interface) | `painel-operacao.md` | B3 |
| Acabamento visual, componentes novos e estados (interface) | `painel-visual.md` | B7 |
| O Vega, personagem do agente (pacote `@painel/vega`, tabela de reações, adoção por tela) | `painel-vega.md` | B8 |
| Geração de imagem e vídeo em três faixas (Gemini, GPT, Grok) | `geracao-de-midia.md` | B11 |
| Peças visuais: ordem GPT → Grok / Antigravity, scripts, catálogo e `PecaNoSvg` | `pecas-visuais.md` | D1c |
| **Compilado de APIs de mídia** (vídeo, imagem, upscaling, áudio; Higgsfield API, fal, Runway, preços e acesso, 2026-10-30) | `apis-de-midia-compilado.md` | pesquisa Claude Code |
| **Recraft** (SVG nativo, estilos de marca, vectorize; preços, limites, MCP e skill; encaixe na Distilla) | `recraft.md` | pesquisa Claude Code |
| Ligação com o repositório de front-end (leitura pelo agente, coleções `componentes` e `conhecimento-frontend`) | `frontend.md` | B12 |
| O Spider, Especialista de teia, debugging e eficiência (varredura sem IA, consertos por código, teia dos agentes, identidade; candidato) | `spider.md` | MET |
| Oficina GPT: ChatGPT web num Chrome persistente da VPS (documento, edição, código simples, imagem na resolução original), agente `gpt` da fila da VPS | `oficina-gpt.md` | GPT |
| O Distilla, subagente de front-end do Vega (repositório fundido em `agentes/distilla`, agente, evento `subagent`, cartão no chat, kits) | `distilla.md` | D3 |
| Guia da ligação real entre interface, BFF, agente e API (SSE no BFF, formato do chat, fim dos dados falsos) | `GUIA_INTEGRACAO_FRONT_BACK_REAL.md` | Antigravity, para a B9 |
| Agentes por conta de API: a tabela de hoje (quem roda em qual conta, modelo, custo) e a PROPOSTA de agentes novos para a conta da HermesAI; seção Contas (`/contas`) e o Atlas que adiciona conta | `agentes-por-conta-de-api.md` | Contas |

Ainda por escrever: Fly e Vercel (C1).

## Conexões
`docs/ambiente/INFRAESTRUTURA.md` (contas), `docs/arquitetura/` (decisões), `painel/contratos/` (formatos).
