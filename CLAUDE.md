# Sintetica — instruções para agentes neste repositório

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Repositório da estrutura multi-agêntica (A2A) da Sintetica: painel de controle, contexto da empresa, método de trabalho. Dono: Gabriel Silva (sócio: Bruno Sabino).

## Leia nesta ordem (e só o que precisar)
1. `processo/00_INDICE.md` → `processo/04_RITUAL_DE_SESSAO.md` (abertura/fechamento).
2. O artigo da tarefa: `processo/01_REGRAS_DE_EXECUCAO.md`, `02_EFFICIENCY_RULES.md`, `03_BRANCHES_E_COMMITS.md` `05_METODO_DE_EFICIENCIA.md` (código antes de IA). **As regras dele, na íntegra: `processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md`; o que ele repete aos chats, com a frase dele: `processo/07_ORIENTACOES_DO_GABRIEL.md`.**
3. `a2a/00_LEIA_PRIMEIRO.md` (o que estamos construindo).
4. `contexto/README.md` e `contexto/06_respostas_do_gabriel_2026-10-27.md` (empresa, clientes; **vale mais que os outros MDs de contexto**).
5. MD de execução da branch. **Só depois** logs, e por último o repositório.

## Regras que valem sempre (resumo; o texto completo está em `processo/`)
- **Método do leitor (Gabriel, 01/11: "PRECISA REALMENTE SEGUIR ESSE MÉTODO").** A leitura pesada vai para o leitor (CLI do Cursor, workers de IA gratuitos no navegador, API do Gemini), que entrega ao agente o EXATO (arquivo, link, caminho, ferramentas, regras); o agente repassa a Diretores e Gerentes só o necessário. Texto e fonte: `processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md`. O aviso é espalhado por `node scripts/avisos/espalhar_aviso.mjs` (checagem: `--checar`).
- **Conexões: leia `docs/ambiente/MAPA_DAS_CONEXOES.md` (ou `a2a conexoes mapa [slug]`) antes de falar com qualquer serviço (Supabase, Fly, VPS, Vercel, as duas contas da API do Claude, Cursor, Grok, Drive, Colab, Oficina GPT...).** Fonte única e viva: como falar, variáveis, rótulo do cofre, como checar e o que fazer se cair. Conexão nova entra lá no mesmo tópico; um teste falha se faltar (ordem do Gabriel, 01/11).
- **NUNCA, NUNCA, JAMAIS, fale que algo funciona ou não funciona sem de fato testar. Para de pressupor (Gabriel, 01/11).** Antes de afirmar, rode o teste real (pedido, comando ou tela reais) e cite o que observou; sem teste, diga "não testei". Status do painel (offline, sinal antigo) é indício, não diagnóstico.
- **NUNCA CRIE REGRAS QUE O GABRIEL NÃO FALOU PARA CRIAR, NUNCA NUNCA NUNCA (R13).** Regra, proibição, trava, portão de OK ou restrição de uso só existe se o Gabriel falou ou se foi combinada com ele. Achado técnico (limite de uma ferramenta, tamanho medido, erro visto) é fato, nunca proibição. Ao revisar texto de outro agente, corte proibição sem origem. Achou que falta alguma coisa? Sugira em uma linha, sem implementar.
- **Terceirize com a frota (L6, pedido do Gabriel, 30/10: "Tem que terceirizar tudo isso com as Grok Machines e etc uai, seja inteligente! Coloca isso como parte do método sempre").** Redigir, montar, pesquisar, resumir, transcrever e gerar peça vão para a frota (Task Giver → Diretor → Workers gratuitos) e o painel retoma por código; a conversa do Vega custa US$ 2 a 3 e fica para decidir e delegar. Modelo: Edwin e a proposta do CRM. Teste de fluxo com IA roda sem modelo (`processo/05`, L7).
- **Dois MDs base por projeto (Gabriel, 03/11).** Todo projeto tem `contexto/projetos/<slug>/contexto-da-empresa.md` e `contexto-do-projeto.md`: leia na abertura, atualize no fechamento. Todo pedido a Worker leva os dois (`scripts/worker/pacote.mjs`, ou `projeto` no `pedir_a_vps`) + 2 a 4 parágrafos do que extrair + o formato de retorno (arquivo, texto ou índice); o modelo que envia não os lê nem os copia. Padrão: `processo/11_OS_DOIS_MDS_BASE_E_O_PACOTE_DE_PEDIDO_AO_WORKER.md`.
- **Pedido exato = pedido fechado.** Pergunta simples ou alvo já indicado: faça só isso (E1).
- **Não releia o repositório** se um MD responde (E2). Não reescreva arquivo para lê-lo (E10).
- **Subagentes: nunca sem pedido expresso do Gabriel.** Sempre perguntar; sem ordem, presumir que não (E12).
- **Sem commit, lint, typecheck ou suíte por edição.** Testes ao fim da branch; commit completo só após o merge, por agente separado (E3, B1). Exceção: mudança de servidor/banco/migration/env/DNS → commit **e push** imediatos (R8).
- **Se o Gabriel pediu push, faça o push** e informe o que não foi testado (R9).
- Branch **nunca edita arquivo geral da raiz**; trabalha em cópia e só o merge atualiza a main (B5).
- MD de execução no ato 1 e atualizado a cada tópico (E4). Plano de branch não se commita antes de executar (B2).
- **Toda pasta tem um MD** de arquivos e conexões (R3). Env table viva com os nomes das variáveis; os valores ficam no cofre do painel (`painel.acessos`) e nos `.env` (R5).
- Se não consegue executar algo: avise **na hora** com código, onde rodar e para quê (R7). Falha de ferramenta: aviso imediato em mensagem própria.
- **Todo chat, agente e subagente tem nome e descrição de execução que batem com o que faz (R12):** trabalho novo = agente novo com nome novo, nunca reaproveitar um com nome antigo.
- **Toda resposta de fechamento começa pelo estado do Git** (B4). **Ao fim de toda execução, salve as memórias do projeto em `docs/memorias/` (R11)**, para o Vega e o próximo agente continuarem sem perguntar.
- **Segurança proporcional, combinada antes, nunca automática (R10):** não crie trava, filtro, confirmação, expiração de chave, regra de aceite nem remoção de segredo por conta própria; o painel é interno, só do Gabriel. Valores de chaves vão em MD privado fora do Git; arquivos do Git só levam nomes (R5). DNS/servidor só por necessidade absoluta, com registro (R6).
- Criar remote, repositório público ou deploy externo: só pergunta se houver dúvida de qual conta usar (contas mapeadas em `docs/ambiente/INFRAESTRUTURA.md` não precisam de pergunta).

## Estrutura
- `a2a/` — conceito, referência e (futuro) painel.
- `contexto/` — mapa de projetos, clientes, riscos, histórico.
- `continuidade/multi_agent_continuity/` — regras e memórias da conta Claude (vieram do VELUNA).
- `processo/` — regras de execução, efficiency, branches, rituais, base Standard Process v2.
- `painel/` — construção do painel A2A: plano mestre, contratos (banco, formatos, API, segurança, visual) e um prompt por branch. Comece por `painel/README.md`.
