# B7 — feat/painel-polimento-visual

```
ID: B7            Onda: B            Ferramenta: **Antigravity**
Branch: feat/painel-polimento-visual    Slug: painel-polimento-visual    ref_commit: ponta de `origin/main` depois do commit de correções de interface do merge da onda A
Depende de: A5, A6, merge da onda A      Libera: telas da onda B bonitas e responsivas (adoção depois do merge B)
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Camada de **acabamento visual e responsivo** do painel: shell que funciona de verdade no celular, componentes que faltam para as telas de dados, estados desenhados, movimento com orçamento e os ativos da A6 aplicados no produto. É a branch que transforma "funciona" em "muito bonito". Nada de tela nova de negócio: isso é B1–B3.

## Ler (exatamente)
- `painel/contratos/09_identidade_visual_e_front.md` (inteiro), `docs/integracoes/painel-web.md`, `packages/ui/README.md`, `apps/painel/public/painel/MANIFEST.md`.
- `docs/diario/execucoes/MERGE-onda-A--RELATORIO.md` (§2 costura 7, §3 orçamento de bundle e `/kit`, §5 ativos procedurais) e os MDs de execução `A5-…` e `A6-…`.
- **Repositório de front-end, somente leitura** (`C:\dev\aprendizado_frontend`, genérico, não é produto): `topicos/` 02, 03, 05, 06, 15, 16, 34 (passos 6 e 7), 35, 36 (passos 11 a 14); `design/conceitos/` 22, 23, 29, 31, 33, 40, 41, 46; `27_rodada6_repos_links_sites_apps.md` e `28_rodada6_videos.md` (paleta de comandos, estados vazios, tabelas no celular, atalhos); `ferramentas/` (`auditoria-botoes-campos.py`, `auditoria-tabelas-largas.py`, `medir-qualidade-layout.py`, `exemplo-verificar-*.mjs`, `exemplo-qa-comum.mjs`); `toolkits/direcao-de-design/` (skill `revisao-de-design` como checklist de revisão).
- Licença: use as lições como método. **Não copie código** de `webstar_raw/` nem de `repos_ref/` sem conferir a licença (React Bits tem Commons Clause: não copie). Nada de identidade ou conteúdo de outro produto.

## Touch
`packages/ui/**` · `apps/painel/app/layout.tsx` · `apps/painel/app/login/**` · `apps/painel/app/(painel)/{layout,page,loading,error,not-found}.tsx` · `apps/painel/app/%5Fkit/**` (a vitrine) · `apps/painel/lib/nav.ts` · `apps/painel/public/painel/**` (só ligar ativos e declarar derivados leves no `MANIFEST.md`) · `apps/painel/app/{icon,apple-icon,opengraph-image,manifest}.*` · `apps/painel/tests/qa/**` · `docs/integracoes/painel-visual.md`.
## Do not touch
`apps/painel/app/(painel)/{chat,projetos,tarefas,agentes,execucoes,colab,continuidade,conexoes,custos}/**`, `apps/painel/features/**`, `apps/painel/app/api/**`, `services/`, `crates/`, `supabase/`, `agentes/`, `painel/contratos/`, o repositório de front-end (leitura apenas).

## Invariantes
- **Mudanças em `packages/ui` são só aditivas.** B1, B2 e B3 constroem em cima da API atual neste momento: nenhum export, prop, nome de classe ou comportamento existente muda. Ao fim, o `typecheck` de todos os workspaces passa sem editar `features/`.
- A base de primitivas é a da A5; não misture shadcn/Radix/Base UI. Dependência nova: versão fixa (sem `^`), publicada há mais de 2 semanas, peso medido e justificado no MD. Paleta de comandos e efeitos pesados carregam **sob demanda**.
- Tema escuro da marca. Cor de destaque é escassa: o roxo marca a ação primária e o estado ativo, não decora.
- Área logada: movimento só comunica estado, mais **um** efeito por tela (contador de KPI). Decorativo só no login e em cenas. Todo loop pausa com a aba oculta, fora da tela, com `prefers-reduced-motion` e com `saveData`; em reduce, **reduz sem zerar** (some o que desloca, gira, escala; ficam transições curtas de cor e opacidade). Nada de scroll suave (Lenis) no app.
- Texto vindo de agentes e de logs continua texto puro. Sem dado de cliente em exemplos.

## Tópicos
- **T1** Diagnóstico antes: capturas 320/375/768/1024/1440 de login, centro de comando e vitrine; auditorias do repositório de front (botões/campos, tabelas largas, qualidade de layout); First Load JS de cada rota; lista dos 10 piores defeitos por impacto no MD.
- **T2** Base responsiva: tipografia fluida (`clamp`), espaço Fibonacci, container queries nos cartões, `dvh`, `env(safe-area-inset-*)`, zero rolagem horizontal de 320 px a 1440 px, alvos de toque ≥ 44 px, foco visível consistente, `tabular-nums` nas métricas, `text-wrap: balance/pretty`.
- **T3** AppShell: desktop com barra lateral recolhível (preferência lembrada, com `try/catch`); tablet em trilho de ícones; celular com **barra inferior de 4 destinos + "Mais"** (Sheet); cabeçalho compacto com migalhas; "pular para o conteúdo" que aponta para um `main` real; `aria-current` na rota; fundo `inert` e foco preso quando a gaveta abre; **indicador do SSE** (ao vivo / reconectando / sem conexão).
- **T4** Paleta de comandos (Ctrl/⌘+K) e atalhos (`?` lista; `g` + letra navega para as dez telas). Registro de comandos por contexto (`registerCommands`) para as telas da onda B contribuírem depois do merge. Carregada sob demanda.
- **T5** Componentes novos e aditivos, todos na vitrine com todos os estados: `PageHeader` (título, descrição, **uma** ação primária, migalhas), `FilterBar` (gaveta `<details>` no celular, chips removíveis, "Limpar filtros (N)", filtros na URL via `useUrlFilters`), `DataTable` com modo cartão por container query + cabeçalho e 1ª coluna fixos + sombra de rolagem, `EmptyState` tipado (`primeiro-uso`, `sem-resultados`, `sem-acesso`, `aguardando`) com ilustração, `ErrorState` ("Tentar de novo"), `StatTile` (contador + sparkline acessível), `LiveBadge`/`Pulse`.
- **T6** Estados do grupo `(painel)`: `loading.tsx` (esqueleto no formato final, sem salto de layout), `error.tsx` (mensagem humana, `reset`, sem stack), `not-found.tsx`. Toast só para confirmar ação concluída.
- **T7** Movimento com orçamento: tokens de duração e curva, regra global de reduce, canvases (Lattice, Synthesis, DotField, AgentOrbit) iniciando em idle, pausando fora da tela, com `saveData` e fallback CSS estático; entrada de página sutil (View Transitions só se for Baseline no alvo e não aumentar o bundle).
- **T8** Ativos da A6 no produto, conforme o `MANIFEST.md`: cena do login (vídeo com `poster`, `muted playsinline` e botão de pausa), emblema, ilustrações nos estados vazios, texturas, ícones, `icon`/`apple-icon`/`opengraph-image`/`manifest` (nome, `theme-color`), `next/image` ou `<picture>` com tamanhos certos. Nenhum ativo novo; derivados leves (≤ 300 KB, AVIF/WebP) só se declarados no manifesto. A auditoria apontou emenda no loop do login: confira, e se não ficar bom **sinalize** (vai para uma passada de geração real) em vez de maquiar.
- **T9** Login e orçamento: medir o First Load JS gz (hoje ≈ 105–108 KB; o contrato 09 diz 90). Reduza o que der sem perder a cena (canvas só depois do primeiro desenho, subconjunto de fonte, remover biblioteca) e **relate o número final**. Não altere o contrato: o orçamento é decisão do Gabriel.
- **T10** QA e documento: Playwright em 320/375/768/1024/1440 e paisagem 667×375 (sem rolagem horizontal, teclado, reduced-motion, paleta, gaveta), axe, CLS/LCP do login e do centro, auditorias do repo de front **depois**, revisão pela skill `revisao-de-design`, capturas antes/depois, e `docs/integracoes/painel-visual.md` com "como as telas da onda B devem usar" (cada componente com exemplo de 3 linhas).

## Aceite
| id | verificação |
|---|---|
| B7-1 | `next build` passa; centro de comando ≤ 170 KB gz e login **não pior** que o de hoje, ambos medidos e colados (saída) |
| B7-2 | Playwright 320/375/768/1024/1440 e 667×375: zero rolagem horizontal; alvos de toque da navegação ≥ 44 px (relatório) |
| B7-3 | axe sem `serious`/`critical` em login, centro e vitrine; teclado completo na navegação, na paleta e na gaveta (foco preso, `Esc`, foco devolvido) |
| B7-4 | Com `prefers-reduced-motion`: sem animação de deslocamento, canvases parados, transições só de cor/opacidade (teste + captura) |
| B7-5 | API de `packages/ui` só aditiva: `git diff` dos exports mostra apenas acréscimos e o `typecheck` dos 4 workspaces passa sem tocar `features/` |
| B7-6 | Ativos usados conforme o `MANIFEST.md`, nenhum novo sem declaração, nada > 5 MB; CLS do login < 0,05 (medida) |
| B7-7 | Capturas 375/768/1440 antes/depois e vídeo/GIF curto da navegação do celular e da paleta no MD |
| B7-8 | Auditorias do repo de front rodadas antes e depois, com a tabela de diferenças no MD; `grep` de segredos sem achados |
