# Hierarquia da frota e terceirização do trabalho: quem faz o quê, onde, quando e por quê (02/11/2026)

> **Este MD não cria regra.** Tudo vem de regras e frases do Gabriel já registradas em `05_METODO_DE_EFICIENCIA.md` (L6, L7, L8 e multiplicidade), `docs/integracoes/manual-de-bordo.md` (a ficha viva está em `painel.manual_de_bordo`) e `agentes/grokbot/frota/00_METODO_DA_FROTA.md`. Pedido do Gabriel, 02/11: a terceirização na hierarquia tem de estar **muito bem explicada** no método. Método geral: `09_METODO_COMPLETO_DE_EFICIENCIA.md`; aviso curto: `docs/integracoes/aviso-do-metodo.txt`.

## 1. A regra que manda em tudo (L6, Gabriel, 30/10)
*"Tem que terceirizar tudo isso com as Grok Machines e etc uai, seja inteligente! Coloca isso como parte do método sempre."*
- **Por quê:** a conversa do Vega custa US$ 2 a 3 e cada token que entra nele é o mais caro do painel. O trabalho que não é decidir nem conversar vai para a frota, que usa cota de assinatura, níveis gratuitos e chats de navegador.
- **O que vai para a frota:** redigir, montar, pesquisar, resumir, transcrever, gerar peça, código simples, leitura pesada de repositório e banco.
- **O que fica no Vega:** decidir, conversar com o Gabriel e o Bruno, despachar e acompanhar.
- **Como desenhar um fluxo novo:** pedido à frota + entrega por `a2a` ou RPC + passo por código no painel (que retoma sozinho). Modelo de referência: o Edwin (`docs/integracoes/edwin.md`) e a proposta do CRM (`docs/comercial/propostas-e-contratos.md`).
- **Segmentar ao máximo:** uma frente = uma branch = um agente = um conjunto de pastas. Todo trabalho se divide no máximo de pedaços independentes, em paralelo; duas frentes nunca tocam a mesma pasta e o merge final é de um agente separado.

## 2. As camadas (hierarquia: Sol → Diretores → Gerentes, Indústrias e Workers; Especialistas fora)
| Camada | Quem | Para que serve | Onde roda | Quando usar | Por quê |
|---|---|---|---|---|---|
| **Sol** | Vega (API do Claude, Haiku 5.5 médio) | decide, conversa, despacha, acompanha | Fly (painel) | sempre que o Gabriel ou o Bruno falam; para delegar | é o único que fala com as pessoas; não deve fazer o trabalho pesado |
| **Diretores** | Grok Bots: 4 centrais (Grok Machine, Task Giver, VEGA Chat, VEGA Retro), bots de tarefa, Cobaia | orquestram: criam e operam os outros, 24 h, rotina de 5 min pelo Supabase; não codam pesado | máquina do Grok (sede) | todo pedido de trabalho que o Vega não resolve por código; o Task Giver cria um bot de tarefa por pedido | transformam um pedido em frentes, abrem os agentes certos e respondem na conversa de origem |
| **Gerentes** | Claude Code, Antigravity, GPT de desktop (Codex), Cursor CLI | tocam código com contexto e repositório, numa worktree e numa branch | máquinas da frota (VPS, máquina do Grok) | arquitetura, API, banco, migrations (Claude Code); interface (Antigravity); transformar arquivos e scripts pequenos (Codex); leitura e plano de repositório (Cursor CLI) | cota da assinatura, várias sessões por conta, sem custo de API por token |
| **Indústrias (VMs)** | Cursor Cloud, Colab, máquina do Grok | executam um trabalho inteiro e somem | VMs na nuvem | trabalho longo de código, GPU, processamento pesado | não ocupam a CPU e a memória da sede |
| **Workers** | chats de navegador: DeepSeek, Gemini, ChatGPT, Grok, Claude, Origin (candidatos Kimi, Qwen, GLM, Doubao) | tarefas curtas e baratas em paralelo | navegadores logados | texto, pesquisa, resumo, JSON, código simples, imagem e vídeo, revisão | cota própria e gratuita; o DeepSeek é gratuito e sem limite |
| **Especialistas** (fora da hierarquia) | Distilla, Veluna, Zombee, Prompt-Lens | função fixa e treinada (front de alto nível, vendas, prompts) | chamados direto pelo Vega | quando o trabalho é exatamente a função deles | treinados para isso; o Vega os chama direto, sem Diretor |
Fichas por ferramenta (como chamar, conta, custo, limites): `painel.manual_de_bordo`, `a2a manual`, ferramenta `ver_manual_de_bordo`.

## 3. Para onde mandar cada coisa (ordem de decisão; Manual de Bordo §2)
0. **Antes de IA:** consulta ao banco, script ou programa salvo (`05` §1). IA só para o que o código não resolve.
1. **Texto, pesquisa, raciocínio, resumo, tradução, código simples:** DeepSeek primeiro. Documento comercial (proposta, minuta): pedido ao Task Giver, Worker DeepSeek redige o JSON e entrega com `a2a proposta entregar`; nunca conversa do Vega.
2. **Imagem e vídeo:** ChatGPT no navegador para peça elaborada de altíssimo nível; Gemini para 4K, animação complexa e o upscaling de toda peça; Grok para volume; Codex só transforma imagem.
3. **Tarefa pontual de repositório (busca, leitura de contexto, limpeza, merge, revisão):** Cloud Cursor pela CLI (o ideal para agentes do painel) ou Origin no navegador (L8); contas `cursor-2` primeiro, `cursor-1` reserva.
4. **Código numa branch própria:** Indústria Cursor Cloud (várias em paralelo) ou Gerente.
5. **Arquitetura, API, banco, migrations:** Claude Code. **Interface:** Antigravity; front de alto nível: Distilla.
6. **GPU e processamento pesado:** Colab (Kaggle de reserva).
7. **Mudar o Vega, o painel ou os bots:** VEGA Retro.

## 4. O fluxo de uma tarefa (ordem fixa; `00_METODO_DA_FROTA.md` §3)
Gabriel → Vega → (falta informação) `ask` ao VEGA Chat; (falta preparo) `machine_job` ao Grok Machine; (trabalho) `create_bot` ao Task Giver → bot da tarefa, que se registra na conversa do Vega, abre os agentes (Claude Code, Cursor Cloud, Workers de navegador), registra cada um, manda progresso a cada 5 min e responde na conversa. Pedido simples a um agente que já existe vai direto a ele. Para repositório, o leitor entrega o exato e o agente repassa só o necessário (`08`).

## 5. Multiplicidade (como render mais)
Toda conta de IA aceita muitos chats ao mesmo tempo (Claude Max, Antigravity, Codex, Cursor e todos os Workers): agente novo = chat novo na mesma conta; conta "em uso" nunca é bloqueio. Conflito só no mesmo chat, pasta ou branch; a saída é chat novo e worktree própria. Divida o trabalho entre os Workers gratuitos antes de gastar a cota dos Gerentes ou dos planos pagos. Antes de prometer prazo: `a2a metricas --dias 14`. O Despachante (`painel.despachar_sugestao`) sugere ferramenta e frentes; `painel.lotacao` mostra o quadro.

## 6. O que sempre vale em qualquer camada
Nenhuma compra de crédito, plano ou faturamento. Acessos no cofre `painel.acessos` (ler antes de pedir login). Nome e descrição de cada agente batem com o trabalho (R12). Nenhum agente abre o Vega com modelo para trabalho de rotina: vai à fila da VPS. Nunca criar regra que o Gabriel não falou (R13); nunca afirmar sem testar.
