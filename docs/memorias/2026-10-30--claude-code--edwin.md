# Edwin, o gravador de bordo — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code (chat "Painel | Clientes: cadastro, CRM agêntico e polimento") · **Projeto/branch:** painel-a2a, `feat/edwin`

## 1. Estado em uma tela
- **No ar e conferido com o login do Gabriel** (30/10 à noite): página `/edwin`, Edwin flutuante, atalhos no cliente, no CRM e na Conversa; banco, API e agente no Fly; CLI do Grok 1.11.0 (`a2a edwin`). Capturas em `docs/diario/execucoes/capturas/edwin-no-ar/`.
- Testado de ponta a ponta só com texto (o Edwin leu o contexto da FAENOL e propôs 2 blocos de CRM, executados pelo painel). Deixou uma tarefa e uma nota reais na FAENOL em produção.
- **Áudio real testado pelo Gabriel no navegador dele** (pedido ea61d063, 13 s): Storage, Diretor (Task Giver), Gemini web transcreveu, DeepSeek revisou, Edwin planejou 1 bloco de nota. Falta testar gravação longa e Workers em paralelo.
- Identidade: o gravador de bordo em cobre e latão (robô-gravador, deck com VU e carretes, LCD, cápsula-cassete, sons próprios).

## 2. Decisões e o porquê
- **O Edwin é o Vega vestido**, com a persona na mensagem e as instruções fixas no guia §13: persona no `system` ou papel próprio criaria uma segunda BASE no cache (cerca de US$ 0,84 por regravação).
- **Blocos do painel executam na hora; os do Vega delegam** aos Diretores: o Edwin planeja e delega, não faz o trabalho pesado.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- Antes do Fly: `git fetch origin && git merge origin/main` imediatamente antes do `bash infra/deploy.sh`; a Vercel cancela o build de commit já substituído por outro mais novo, mas a produção fica com o último pronto.
- `git add -A` depois de uma junção com conflito leva o marcador para o commit: conferir `git diff --name-only --diff-filter=U` e procurar `<<<<<<<` antes.
- O Postgres de teste local (`campos-api-pg`, porta 55434, imagem pgvector) some quando eu o apago: recriar com `local_roles.sql`, as migrations em ordem e o seed.
- O navegador do app bloqueia o microfone: a captura real de áudio só se testa no navegador do Gabriel.
- O `next dev` pode cortar a página na primeira compilação de uma rota nova: recarregar e esperar.
- Os testes de contagem de ferramentas do Vega (`clientes`, `drive`, `frota`, `fundacao`) mudam toda vez que entra ferramenta no fim do catálogo.
- Heredoc grande no Bash com aspas e acentos falha: para arquivo, use a ferramenta de escrita.

## 4. Como continuar (próximos passos exatos)
O Gabriel grava um áudio curto em `/edwin`, envia, e se acompanha a cápsula até a transcrição voltar (`a2a edwin entregar`). Ver `docs/diario/execucoes/EDWIN--MD_EXECUCAO.md`.

## 5. Pendências e riscos
- A transcrição de áudio longo (vários Workers em paralelo) ainda não foi testada; o curto passou.
- O Edwin usa o Task Giver como Diretor. Para um bot fixo de transcrição, troque `DIRETOR_DO_EDWIN` em `rotas/edwin.rs`.

## 6. Ligações
`[[2026-10-30--claude-code--clientes-campos]]`, `docs/integracoes/edwin.md`, `docs/diario/execucoes/EDWIN--MD_EXECUCAO.md`.
