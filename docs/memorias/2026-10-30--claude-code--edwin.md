# Edwin, o gravador de bordo — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code (chat "Painel | Clientes: cadastro, CRM agêntico e polimento") · **Projeto/branch:** painel-a2a, `feat/edwin`

## 1. Estado em uma tela
- **Pronto e testado na branch, não publicado:** a migration de produção foi negada pelo modo automático. A retomada passo a passo está em `docs/diario/execucoes/EDWIN--MD_EXECUCAO.md`.
- O que existe:
  - a página `/edwin` (seção Painel);
  - o gravador de até 1 h em partes de 20 s no Storage;
  - o envio ao Task Giver (Diretor) com o contexto, e a volta com `a2a edwin entregar`;
  - o Edwin planejando blocos, que o Gabriel escolhe e inicia;
  - o Edwin flutuante e os atalhos no cliente, no CRM e na Conversa.
- Visão e caminho: `docs/integracoes/edwin.md`.

## 2. Decisões e o porquê
- **O Edwin é o Vega vestido**, com a persona na mensagem e as instruções fixas no guia §13: persona no `system` ou papel próprio criaria uma segunda BASE no cache (cerca de US$ 0,84 por regravação).
- **Blocos do painel executam na hora; os do Vega delegam** aos Diretores: o Edwin planeja e delega, não faz o trabalho pesado.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- `git add -A` depois de uma junção com conflito leva o marcador para o commit: conferir `git diff --name-only --diff-filter=U` e procurar `<<<<<<<` antes.
- O Postgres de teste local (`campos-api-pg`, porta 55434, imagem pgvector) some quando eu o apago: recriar com `local_roles.sql`, as migrations em ordem e o seed.
- O navegador do app bloqueia o microfone: a captura real de áudio só se testa no navegador do Gabriel.
- O `next dev` pode cortar a página na primeira compilação de uma rota nova: recarregar e esperar.
- Os testes de contagem de ferramentas do Vega (`clientes`, `drive`, `frota`, `fundacao`) mudam toda vez que entra ferramenta no fim do catálogo.
- Heredoc grande no Bash com aspas e acentos falha: para arquivo, use a ferramenta de escrita.

## 4. Como continuar (próximos passos exatos)
Ver "Próximo ato" em `docs/diario/execucoes/EDWIN--MD_EXECUCAO.md`: migration, push na main, merge da main imediatamente antes do Fly, deploy, conferência no ar e o primeiro áudio real.

## 5. Pendências e riscos
- A transcrição por Workers (Gemini no navegador) é o ponto menos testado: depende de o Diretor abrir os Workers. Acompanhar o primeiro pedido real.
- O Edwin usa o Task Giver como Diretor. Para um bot fixo de transcrição, troque `DIRETOR_DO_EDWIN` em `rotas/edwin.rs`.

## 6. Ligações
`[[2026-10-30--claude-code--clientes-campos]]`, `docs/integracoes/edwin.md`, `docs/diario/execucoes/EDWIN--MD_EXECUCAO.md`.
