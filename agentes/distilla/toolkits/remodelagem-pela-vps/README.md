# remodelagem-pela-vps — remodelar o front-end de um produto inteiro com a frota do Claude Code da VPS

> Sobe para: [toolkits](../README.md). Primeiro uso: Admin da IOCUS Park, 31/10/2026 (memória
> `docs/memorias/2026-10-31--claude-code--iocus-admin-remodelagem.md`). MD de execução:
> `docs/diario/execucoes/IOCUS-ADMIN-REMODELAGEM--MD_EXECUCAO.md`.

## O que é
Um orquestrador bash (`orquestrador.sh`) e seis briefs (`briefs/`) que rodam numa sessão tmux da VPS e
remodelam o visual de um app web inteiro, sem perder função, em três ondas de chats `claude -p`:

| Onda | Chat | Branch | Faz |
|---|---|---|---|
| 1 | Fundação visual | `<base>-fundacao` | contrato de design a partir do brandbook (`admin/docs/DESIGN_REMODELAGEM.md`), tokens, `ui/*`, casca, login, início |
| 1 | Ateliê de elementos | `<base>-elementos` | ilustrações, fundos, padrões e animações SVG; raster pela Oficina GPT, Real-ESRGAN da VPS; manifesto `public/brand/ELEMENTOS.md` |
| 1 | Bancada de teste | `<base>-bancada` | backend e Supabase **locais** com semente + roteiro Playwright de todas as rotas (1440/768/375, claro/escuro, console, HTTP ≥ 400, fluxos), rótulo `antes` |
| 2 | Telas (N chats, grupos disjuntos de rotas) | `<base>-<grupo>` | cada grupo no contrato; não tocam `ui/`, `layout/`, `globals.css` |
| 3 | Integração e conferência | `<base>` | merge da main, promoção à base do repetido, polimento 375/768/1440, bancada `depois` × `antes`, registro de reversão consolidado |

## Por que funciona (o que o primeiro uso provou)
- **Base antes das telas:** a Fundação remapeou as cores do Tailwind para a marca, então ~300 usos nas telas herdaram a
  marca e o contraste sem edição; os chats de tela partiram de um contrato escrito.
- **Grupos disjuntos:** zero conflito de merge entre três chats em paralelo.
- **Bancada com dado de semente** em vez de produção: prova "nenhuma função parou" sem senha real (50/50 rotas, 64/64
  passos, 0 achados novos; tirou 5 rolagens laterais pré-existentes).
- **Registro por chat** (`REGISTRO_<slug>.md`, um arquivo por chat para não conflitar) consolidado no fim em
  `REGISTRO_DE_MUDANCAS.md` (voltar tudo, por área, por commit).
- **Retomada sem parar:** estado lido da última linha `result` do stream-json; sem `success`, espera 10 min e
  `--resume` (limite da assinatura); verificação vermelha volta ao mesmo chat (`repara`).
- Tempo real no primeiro uso: ~2 h do início ao fim (Fundação 25 min; telas ~50 min em paralelo; integração 43 min).

## Como reaproveitar
1. Clone o repositório do produto na VPS (`~/build/<frente>/repo`); credencial do Git por arquivo 600 lido pelo
   `credential.helper` (nunca na URL do remote).
2. Ajuste nos briefs: produto, caminhos (`admin/`), fontes de marca, grupos de rotas (`ESCOPO` no orquestrador), o comando
   de build com variáveis públicas, onde publica e como voltar.
3. Linha de base verde antes (`tsc`, testes, build) e anote no MD de execução.
4. `tmux new-session -d -s <frente> "bash ~/build/<frente>/orquestrador.sh"`; acompanhe `logs/orquestrador.log`.
5. No fim: revise você mesmo (tela + relatório da bancada), push da branch, link do preview para o dono conferir.

## Falhas conhecidas
| Sintoma | Causa | Saída |
|---|---|---|
| `git fetch` do repo do cliente dá "Repository not found" | conta ativa do `gh` é outra | `gh auth token --user <conta>` no cabeçalho da chamada |
| Mudar o pedido no meio | `claude -p` não recebe mensagem nova | matar o tmux, reescrever briefs e retomar cada chat com `--resume` e um prompt de adendo (o v2 deste kit já faz) |
| `seed.sql` do repo quebra nas migrations atuais | semente desatualizada | a bancada usa cópia corrigida fora do Git |
| Ilustração com 0 px | `[&_img]:w-auto` sobre SVG só com `viewBox` | componente de estado respeita `width` |
| Preview da Vercel responde 302 | proteção de deploy do time | o dono entra com a conta da Vercel do time |
