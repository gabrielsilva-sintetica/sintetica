# D1e — Páginas de VMs e Workers no Painel A2A da Sintetica

> **Branch:** `feat/vms-e-workers`  
> **Worktree:** `C:\dev\Sintetica-wt\frota-antigravity`  
> **Data:** 2026-10-30  
> **Executor:** Antigravity  

---

## 1. Resumo da Entrega

Nesta rodada **D1e**, foram criadas duas novas páginas especializadas no Painel A2A:
1. **`/vms` ("VMs"):** Substitui o antigo `/colab` no menu de navegação e consolida instâncias e máquinas virtuais operadas pela frota (Google Colab, Cursor Cloud e Origin do Cursor). Integra o painel completo de sessões de GPU e Compute Units do Colab na aba dedicada "Sessões Colab & CUs". Mantém redirecionamento automático de `/colab` para `/vms`.
2. **`/workers` ("Workers"):** Página dedicada às sessões de navegador e automações web operadas pelo Grok (Grok Browser), Claude (navegador embutido) e outros agentes web (ChatGPT, Gemini, etc.). Agrupadas por navegador, exibindo o nome de exibição do chat, logo de ferramenta (`LogoDoAgente`), identificador de conta (`conta`), status em tempo real, última mensagem e link direto para a aba/sessão (`ref`).

Ambas as páginas contam com:
- Design System Contrato 09: modo escuro estrito, tokens cósmicos (`--accent-hi`, `--bg-card`, `--border-color`), tipografia Archivo + JetBrains Mono.
- Filtros em segmentos estilizados (`.s-segmento`) com `aria-pressed="true"`, sem `<select>` nativo.
- Estados vazios desenhados com ilustrações dedicadas (`empty-vms.svg`, `empty-workers.svg`), descritores Prompt-Lens correspondentes em `assets-src/illustrations/` e integração via `VazioDesenhado`.
- Suporte a foco e diálogo com o Vega através de `abrirConversaCom`.
- Responsividade total verificada em Desktop (1440×900), Tablet (768×1024) e Mobile (375×812).

---

## 2. Estrutura dos Arquivos Criados e Modificados

### Navegação e Roteamento
- `packages/ui/src/lib/nav.ts`:
  - Substituído item `colab` por `vms` (`/vms`, ícone `cpu`, rótulo "VMs", descrição "Máquinas do Colab, do Cursor Cloud e do Origin").
  - Adicionado item `workers` (`/workers`, ícone `app-window`, rótulo "Workers", descrição "Sessões e guias de navegador dos agentes").
- `packages/ui/src/components/shell/AppShell.tsx`:
  - Mapeado ícone `app-window` a partir de `lucide-react`.
  - Atalhos de teclado atualizados: `o` navega para `/vms`; novo atalho `w` navega para `/workers`.
- `packages/ui/src/components/shell/CommandPalette.tsx`:
  - Registrado atalho `g o` para `/vms` e `g w` para `/workers`.
- `apps/painel/app/(painel)/colab/page.tsx`:
  - Redireciona via `redirect('/vms')`.

### Novas Telas e Funcionalidades
- `apps/painel/features/vms/`:
  - `vms.module.css`: Grid responsivo, cartões translúcidos com blur e gradiente radial lilás, blocos de execução com badge de branch git, links externos mono e botão de foco "Falar com Vega".
  - `VmsDashboard.tsx`: Dashboard com `StatTile` (Total VMs, Em Execução, Google Colab, Cursor & Origin), filtros `s-segmento` (`todas`, `colab`, `cursor`, `origin`, `jobs`), classificação determinística (`ehVM` e `categoriaDaVM`), e aba `jobs` com o `ColabDashboard` incorporado.
- `apps/painel/app/(painel)/vms/page.tsx`:
  - Ponto de entrada Next.js com metadados e renderização do `<VmsDashboard />`.
- `apps/painel/features/workers/`:
  - `workers.module.css`: Grid responsivo com acentos azuis/céu elétrico (`#38bdf8`), balão de mensagem mono com direção ("Do agente" / "Do painel") e timestamp relativo, tags de conta e botões de ação.
  - `WorkersDashboard.tsx`: Dashboard com `StatTile` (Total Workers, Em Execução, Contas Ativas, Grok & Claude), filtros `s-segmento` (`todos`, `grok`, `claude`, `outros`), classificação determinística (`ehWorker` e `categoriaDoWorker`).
- `apps/painel/app/(painel)/workers/page.tsx`:
  - Ponto de entrada Next.js com metadados e renderização do `<WorkersDashboard />`.

### Ilustrações e Estados Vazios
- `apps/painel/public/painel/illustrations/empty-vms.svg`: Nós de servidores empilhados com órbitas e antenas cósmicas.
- `apps/painel/public/painel/illustrations/empty-workers.svg`: Janelas de navegador em camadas translúcidas com nós de automação e cursores.
- `apps/painel/components/vega/VazioDesenhado.tsx`: Tipagem atualizada para aceitar `'empty-vms'` e `'empty-workers'`.
- `assets-src/illustrations/empty-vms.json`: Descritor Prompt-Lens (8 blocos).
- `assets-src/illustrations/empty-workers.json`: Descritor Prompt-Lens (8 blocos).

---

## 3. Testes e Qualidade

### Testes Unitários
- Criado arquivo `apps/painel/tests/unit/vms-workers.test.tsx` com 6 suítes completas (100% offline, dados reais da frota via `mapearFrota`):
  1. `classifica VMs e categorias corretamente`
  2. `renderiza os cartões de VM e estatísticas`
  3. `permite filtrar por categoria e acessar aba de jobs do Colab`
  4. `classifica Workers e navegadores corretamente`
  5. `renderiza os cartões de Worker, contas e mensagens`
  6. `permite filtrar por navegador (Grok, Claude, Outros)`
- Atualizado `apps/painel/tests/unit/sem-mock-fora-da-demonstracao.test.ts` para registrar os novos diretórios de página `vms` e `workers`.

**Resultado dos Testes:**
- `npx vitest run`: **32 passed (32 arquivos), 381 passed (381 testes)**
- `npm run typecheck`: **0 erros (TypeScript limpo)**
- `npm run build`: **Next.js 15 compilou 26 rotas com sucesso, incluindo `/vms` e `/workers`**

### Capturas Visuais (QA)
Criado e executado o script `apps/painel/tests/qa/capturar-vms-workers.mjs` com Playwright:
- `docs/diario/execucoes/capturas/d1e/01-vms-desktop-1440x900.png`
- `docs/diario/execucoes/capturas/d1e/02-vms-colab-tab-1440x900.png`
- `docs/diario/execucoes/capturas/d1e/03-workers-desktop-1440x900.png`
- `docs/diario/execucoes/capturas/d1e/04-vms-tablet-768x1024.png`
- `docs/diario/execucoes/capturas/d1e/05-workers-tablet-768x1024.png`
- `docs/diario/execucoes/capturas/d1e/06-vms-mobile-375x812.png`
- `docs/diario/execucoes/capturas/d1e/07-workers-mobile-375x812.png`

## Juntada e ajustes (Claude Code, 2026-10-30)
- `8d33829` juntado na `main` sem conflito. Ajustes na juntada: as duas páginas passaram a ler `GET compute?kind=vms|workers` (módulo `features/computacao/compute-api.ts`), no lugar de filtrar `GET fleet` adivinhando pelo nome (`includes('vm-')`, `includes('worker')`) e de um provedor "origin" que não existe no dado; famílias reais (Grok, Cursor Cloud, Origin pela `via`, Colab, CLI); workers agrupados pelo navegador gravado; aposentados sob demanda; rótulos em português; número da tela pela ordem do menu; testes refeitos com os exemplos reais do contrato.
- O build do Next recusou `[data-aposentada='true']` solto no CSS Modules (sem classe local): corrigido com a classe do cartão. Typecheck e vitest não pegam isso; rodar `npm run build` antes de publicar mudança de CSS.
- Conferido no ar: `/workers` com os 2 navegadores reais e o worker do teste de ponta a ponta (guia do Grok no navegador embutido do Claude, conta `grok-gabriel`, host "PC do Gabriel").
