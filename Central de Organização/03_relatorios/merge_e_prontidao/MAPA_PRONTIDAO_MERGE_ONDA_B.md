# Mapa de Prontidão e Consolidação — Onda B

> **Data:** 2026-10-28  
> **Finalidade:** Mapear a integração de todas as branches da Onda B para o Agente de Merge (Claude Code / Orquestrador), documentando o estado das frentes mescladas na `main` e o pacote pronto do Vega (`feat/painel-vega`).

---

## 1. Visão Geral das Branches da Onda B

| Branch | Identificador | Responsável | Status Atual | Localização / Artefatos |
|---|---|---|---|---|
| `feat/painel-chat-ui` | B1 | Antigravity | **Mesclada na `main`** | `apps/painel/app/(painel)/chat/`, `features/chat/` |
| `feat/painel-tarefas-ao-vivo` | B2 | Antigravity | **Mesclada na `main`** | `apps/painel/app/(painel)/{projetos,tarefas,agentes,execucoes}` |
| `feat/painel-telas-operacao` | B3 | Antigravity | **Mesclada na `main`** | `apps/painel/app/(painel)/{colab,continuidade,conexoes,custos}` |
| `feat/colab-runner` | B4 | Claude Code (WSL) | **Mesclada na `main`** | `agentes/colab/`, `docs/integracoes/colab.md` |
| `feat/cursor-delegacao` | B5 | Antigravity | **Mesclada na `main`** | `agentes/cursor/`, `docs/integracoes/cursor.md` |
| `feat/painel-drive` | B6 | Antigravity | **Mesclada na `main`** | `crates/conector-drive/`, `docs/integracoes/drive.md` |
| `feat/painel-polimento-visual` | B7 | Antigravity | **Mesclada na `main`** | `packages/ui/**`, shell do painel, tokens |
| **`feat/painel-vega`** | **B8** | **Antigravity / Claude** | **PRONTA PARA MERGE** | Worktree `C:\dev\Sintetica-wt\painel-vega` |
| `feat/painel-agente-v2` | B10 | Claude Code | **Mesclada na `main`** | `services/agente/**`, `services/painel-api/**` |
| `feat/painel-ligacao-real` | B9 | Antigravity | **Próxima frente (fecho)** | Depende do merge da B8 na `main` |

---

## 2. Inventário de Arquivos do Vega (B8) para Entrada na `main`

O Vega está integralmente validado no worktree `C:\dev\Sintetica-wt\painel-vega`. Os seguintes diretórios e arquivos devem ser trazidos na integração:

### A. Pacote Core `@painel/vega`
- **Caminho:** `packages/vega/`
- **Conteúdo:**
  - `src/` (Símbolos SVG em luz, máquina de estados, contexto do provedor, reações ao vivo, orçamento de piadas, comandos secretos, sons e hooks).
  - `src/nucleo/` (Cena do herói com camadas de profundidade e terminal de fala).
  - `src/mapa/` (Mapa de comunicação A2A com diagrama de trilhos, latências e nós da infraestrutura).
  - `src/abertura/` (Coreografia cinematográfica de abertura com corte em luz e constelação).
  - `test/` (60 testes unitários de lógica, ARIA e conformidade estrita).
  - `test/e2e/` (Testes Playwright de navegador, responsividade, axe e performance).
  - `package.json` (com exports sob demanda `./nucleo`, `./mapa`, `./abertura`).

### B. Rota e Interface Next.js
- **Caminho:** `apps/painel/app/(painel)/vega/`
- **Conteúdo:**
  - `vega-pagina.tsx` (6 abas semânticas: Visão, Conexões, Estados, Garra, Voz, Preferências; ARIA tablist; montagem preguiçosa; favicon e título dinâmicos).
  - `vega.module.css` (estilos dedicados da rota, superfícies de vidro, paleta oficial da Sintetica v2).

### C. Ativos Web Otimizados
- **Caminho:** `apps/painel/public/painel/vega/`
- **Conteúdo:**
  - Fundos WebP e AVIF (com regra: AVIF apenas quando menor que WebP).
  - Loop do campo de luz em WebM e MP4 com pôster estático.
  - Céu da constelação (desktop e mobile).

### D. Descritores Formais (Contrato 11 §3)
- **Caminho:** `assets-src/painel/vega/`
- **Conteúdo:**
  - Descritores JSON para todas as peças (`g1` a `g7`, peças Grok, GPT e masters).

### E. Documentação
- **Caminho:** `docs/integracoes/painel-vega.md`
- **Caminho:** `docs/diario/execucoes/B8-painel-vega--MD_EXECUCAO.md`

---

## 3. Verificações de Integridade da B8 (Evidências de Aceite)

1. **Testes Unitários:** 60/60 aprovados (`npm test -w packages/vega`).
2. **Typecheck:** 0 erros no TypeScript (`npm run typecheck` nos 5 workspaces).
3. **Tamanho do Bundle:** Rota `/vega` compilada com **22 kB descompactado (~7 kB gzip)** (teto é 35 kB).
4. **Acessibilidade:** Auditoria Axe sem violações `serious` ou `critical` em todas as abas.
5. **Responsividade:** Layout testado e aprovado em 375 px, 768 px e 1440 px sem transbordamento horizontal.
6. **Integridade de Identidade (B8-3):**
   - Monograma em luz branca com halo lilás `#B1AAE4` e violeta `#a855f7` (não traço chapado).
   - Estrela como marcador astronômico secundário, nunca rosto do agente.
   - 0 imagens de IA com textos, logos ou formas literais.
   - Cenas carregadas sob demanda (`ssr: false`) com máscara animada de transição.

---

## 4. Instruções para o Agente de Merge (Passo a Passo)

1. No repositório principal `C:\dev\Sintetica` (na branch `main`):
   ```bash
   git status -sb
   ```
2. Trazer os arquivos novos do worktree `C:\dev\Sintetica-wt\painel-vega`:
   - Copiar `packages/vega/` para `packages/vega/`.
   - Copiar `apps/painel/app/(painel)/vega/` para `apps/painel/app/(painel)/vega/`.
   - Copiar `apps/painel/public/painel/vega/` para `apps/painel/public/painel/vega/`.
   - Copiar `assets-src/painel/vega/` para `assets-src/painel/vega/`.
   - Copiar `docs/integracoes/painel-vega.md`.
   - Copiar `docs/diario/execucoes/B8-painel-vega--MD_EXECUCAO.md`.
3. Mesclar as referências de workspace no `package.json` raiz (se ainda não constar `packages/vega`).
4. Rodar testes globais de validação:
   ```bash
   npm run typecheck
   npm test -w packages/vega
   npm run build -w painel-web
   ```
5. Realizar o commit e push da Onda B consolidada.
6. Liberar a criação da branch `feat/painel-ligacao-real` (B9).
