# Regras comuns a toda branch do painel (cada prompt manda ler este arquivo primeiro)

> Texto completo das regras: `C:\dev\Sintetica\processo\` (execução, eficiência, branches, ritual). Aqui está o que muda o comportamento de quem executa uma branch.

## 0. Quem você é e o que é a sua unidade
Você executa **uma branch**: uma frente = uma branch = um agente = um conjunto de pastas (`touch`). Os prompts e contratos ficam em `C:\dev\Sintetica\painel\` (leitura). Cada branch tem pasta própria; **nunca edite a main** (`C:\dev\Sintetica`): trabalhe só no seu worktree.

```bash
# corte (uma vez). Ponta atual do GitHub:
git -C C:\dev\Sintetica fetch origin
git -C C:\dev\Sintetica worktree add -b <BRANCH> C:\dev\Sintetica-wt\<SLUG> origin/main
```
Antigravity: abra **a pasta do worktree** (`C:\dev\Sintetica-wt\<SLUG>`) como workspace; os arquivos de `painel/` (prompts e contratos) já estão lá, porque a documentação-base está na main.
Agente em nuvem (Cursor Cloud, VM do Colab): crie a branch a partir de `origin/main` no clone da nuvem.

**GitHub a partir deste computador:** o `gh` tem mais de uma conta e a ativa NÃO é a da Sintetica; sem o token certo, `git fetch`/`push` falham com "repository not found". Não troque a conta ativa. Use, por comando: `GH_TOKEN="$(gh auth token -u gabrielsilva-sintetica)" git -c credential.helper= -c "credential.helper=!gh auth git-credential" fetch origin` (e o mesmo para `push`). Faça o `fetch` antes de cortar o worktree.
**Contratos:** a fonte é `C:\dev\Sintetica\painel\contratos\` na `main`. Se a cópia do seu worktree for mais antiga que a da main, vale a da main (confira `git -C C:\dev\Sintetica log -1 --format=%h` ao abrir e antes de fechar). Fixtures de teste com formato de chave de API causam falso positivo na varredura de segredos: monte-as em tempo de execução (`"sk-" + "ant-" + …`) ou use um texto que não case com o padrão.

**Quem commita:** o princípio é deixar o mínimo possível só na máquina local. **Agente em nuvem** (Cursor Cloud, Colab, qualquer VM) **commita e dá push na própria branch de trabalho** para o resto da estrutura poder continuar dali (nunca na `main`). **Agente local** (Claude Code ou Antigravity neste computador) não commita até o fim e **não apaga nem arquiva o worktree** antes do merge; só infra viva (secção 2) sobe na hora. A `main` só recebe commit do agente de merge.

## 1. Abertura (nessa ordem, e só isto)
1. `C:\dev\Sintetica\CLAUDE.md`.
2. O prompt da sua branch e a lista **Ler** dele (exata; nada fora dela).
3. **Crie o MD de execução no ato 1** em `docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md` com: bloco `RETOMADA` no topo (estado, próximo ato), aceite, Ler / Touch / Do not touch, tópicos T1…Tn com marca de estado, e uma seção `Sessões` (feito / não feito e por quê / teste rodado / próximo ato). Atualize **a cada tópico concluído**: é o seu único relatório de andamento.
4. `git status -sb` uma vez. Execute **imediatamente**: o plano já está escrito, não peça aprovação dele.

## 2. Durante
- Pedido exato é pedido fechado. Não releia o repositório se um MD responde. Não reescreva arquivo para lê-lo.
- **Sem subagentes.** Só o Gabriel autoriza, expressamente.
- **Sem commit, lint, typecheck ou suíte por edição.** Teste **uma vez, no fim**, no pedaço funcional (script de ponta a ponta). Commit só em duas situações: (a) mudança que afeta a próxima execução mesmo local — servidor, banco/migration, variável de ambiente, deploy, registro —, que sobe **com commit e push na hora** (na branch da tarefa); (b) agente em nuvem, que commita e dá push na própria branch de trabalho (nunca na main).
- Falha de ferramenta ou bloqueio: **avise na hora, em mensagem própria e em destaque**, e pare só aquele item. Se não consegue executar algo, diga o comando, onde rodar e para quê.
- Ação manual não crítica que simplifica tudo (login, permissão, instalar CLI): peça ao Gabriel, com o passo mais simples.
- Criar recurso externo (repositório, projeto no Supabase, app no Fly, projeto na Vercel, pasta no Drive): **pergunte a conta, confirme o nome e só então crie.** Aprovação de uma ação não vale para a seguinte.
- Acessos e segredos: no cofre do painel (`painel.acessos`) e nos `.env`; nos MDs, logs e commits, o nome da variável. DNS e dados de servidor só por necessidade absoluta, com registro.
- Repositórios de cliente e de outros projetos (K2CON, Áurea, IOCUS, Veluna, etc.): **somente leitura**, e só quando o prompt mandar. O painel é da Sintetica: nada de cliente na interface, nos dados de exemplo nem nos testes.
- Escreva em PT-BR, frases curtas, sem códigos internos de regra (diga a regra por extenso).
- O que você não puder fazer por inteiro: **primeira linha em negrito e caixa alta** dizendo o que NÃO será feito; não faça a parte que sobra sem permissão.

## 3. Fechamento (nessa ordem)
1. **A primeira linha da resposta é o estado do Git** (branch, limpo/sujo, à frente/atrás, o que ficou sem commit e por quê).
2. Atualize o MD de execução com o **estado real** (feito / em andamento / não feito / o que quebrou) e o **próximo ato** explícito.
3. Rode o teste da branch (os itens de aceite do prompt), uma vez. Cole a evidência de cada item no MD.
4. `grep` de segredos nos arquivos da branch (comando no contrato de segurança); zero achados.
5. Se tocou migration, variável de ambiente, servidor ou deploy: `git status`, commit e **push** (e informe o que não foi testado).
6. Relatório final curto: o que ficou pronto, o que não, o que o Gabriel precisa decidir. Diga "pronta para o merge da onda" só se todos os itens de aceite passaram.

## 4. Convenções do código
- Identificadores, rotas, colunas e JSON em **inglês snake_case**; texto de interface, mensagens e docs em **PT-BR**.
- Toda pasta nova tem um `README.md` (arquivos e conexões). **Exceção — pastas compartilhadas:** `docs/README.md`, `docs/ambiente/`, `docs/arquitetura/`, `docs/diario/README.md` e `docs/integracoes/README.md` são da branch A1 (e do merge); **não crie nem edite** esses arquivos (se precisar de linha de índice, anote no seu MD de execução). Cada branch só cria o seu próprio `docs/integracoes/<nome>.md` e o seu MD de execução. `.gitignore`: se sua pasta gera arquivos de build (`target/`, `node_modules/`, `dist/`), crie um `.gitignore` dentro da **sua** pasta; nunca versione artefatos de build. Toda conexão externa tem um MD em `docs/integracoes/`.
- Os contratos de `painel/contratos/` são a verdade: se o código precisa divergir, **pare e avise**; não mude o contrato por conta própria.
- Dependências: versão fixa com pelo menos duas semanas de publicada; sem pacote abandonado; justificativa de uma linha no MD de execução.
