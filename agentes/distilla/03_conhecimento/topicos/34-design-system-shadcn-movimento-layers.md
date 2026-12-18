# Sistemas de design com shadcn/ui + movimento (React Bits) + Layers

**Resumo em 3 linhas**
- Receita para montar o design system de uma marca sobre o shadcn/ui: tokens em 3 camadas → CSS vars semânticas do shadcn → componentes copiados (`shadcn add`) → registry da marca → vitrine que mostra tudo em claro e escuro.
- Área logada e dashboards usam só o sistema: tabela, filtros na URL, formulários com `Field`, estados vazio/erro/carregando. Movimento de marca (React Bits) e direção de arte (Layers/GetLayers) ficam nas páginas públicas, com parcimônia.
- Agentes (Claude Code) trabalham pelo MCP do shadcn com vários registries; o CLI fica com versão fixa e `--dry-run`/`--diff` antes de gravar. Base: doc 16 (lido, contado e testado em 2026-10-23).

## Quando usar / quando NÃO usar
- Use em app React/Next com área logada, painel, back-office, formulários ou várias telas que precisam parecer uma família só; e quando a marca precisa ser trocável por tokens (tema claro/escuro, sub-marcas).
- Use React Bits para 1-3 efeitos numa página pública (hero, números, marquee) e Layers para explorar direção visual de landing/campanha.
- NÃO use shadcn numa landing estática sem interatividade: HTML/CSS (guia 28, `04_recursos/starter_kit/`) é mais leve. NÃO use React Bits em tabela, formulário, menu de app ou acima da dobra sem fallback. NÃO use saída do Layers como base do design system nem em área logada (doc 16 §3.4).
- NÃO misture bases de primitivas (Base UI + Radix + React Aria) no mesmo app; escolha uma.

## Como funciona (princípio)
1. **shadcn não é dependência de componentes, é distribuição de código.** O CLI grava `components/ui/*.tsx` no seu repositório; daí em diante o código é seu (doc 16 §1.1-§1.2). O que fica como dependência: a primitiva (Base UI por padrão desde 2026-07-02), `cn`, `class-variance-authority`, `tw-animate-css` e o próprio pacote `shadcn` por causa de `@import "shadcn/tailwind.css"` (doc 16 §5).
2. **Todo componente lê só tokens semânticos** (`bg-primary text-primary-foreground`, `border-border`, `ring-ring`). Trocar a marca = trocar valores das variáveis, nunca classes dos componentes.
3. **Registry é o canal de distribuição da marca**: um item `registry:base` empacota deps, fontes, CSS vars claro/escuro e blocos; outros apps instalam com um comando (doc 16 §1.2, §1.7).
4. **Movimento é exceção com orçamento**: o sistema anima só estados (hover, foco, abrir/fechar overlay); efeito de marca entra por componente isolado, lazy, com fallback e reduced-motion.
5. **O agente consulta antes de gerar**: MCP/skill do shadcn → busca no registry → `add --dry-run` → grava → checklist de auditoria (doc 16 §1.5).

## Receita genérica

### Passo 1 — Projeto e `components.json` (versão fixa)
```bash
# projeto novo (Next + Base UI + estilo nova); troque o preset pelo da marca quando houver
npx -y shadcn@4.22.1 init -t next -b base -n meu-app
# projeto existente
npx -y shadcn@4.22.1 init -b base
# monorepo: componentes num pacote compartilhado
npx -y shadcn@4.22.1 init --monorepo        # ou: -c packages/ui
```
Resultado medido (doc 16 §5): Next 16.4.2 + React 19.3.0 + Tailwind 4, `components.json` com `style: base-nova`, `base: base`, `rsc: true`, `cssVariables: true`, `iconLibrary: lucide`. Mantenha `cssVariables: true` (sem isso as cores viram classes literais e trocar a marca exige reinstalar).

Densidade: app de dados denso → estilo compacto (Rhea) ou o seu próprio; não mude `--spacing` para "compactar", porque isso muda o significado de `p-2`/`w-4` no app inteiro (doc 16 §1.1).

### Passo 2 — Tokens em 3 camadas sobre as variáveis do shadcn
Camada 1 = primitivos da marca (únicos com literais); camada 2 = papéis semânticos que os componentes do shadcn já leem (é a única que o tema escuro sobrescreve); camada 3 = ligação com o Tailwind em `@theme inline` (só `var()`, nunca literal nem `calc()` com primitivo, porque `inline` congela o valor e quebra o tema). Padrão lido em `05_terceiros/repos_ref/getlayers-next16-claude-starter/.claude/rules/design-tokens.md` e compatível com `theming.mdx` do shadcn.
```css
/* app/globals.css */
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@custom-variant dark (&:is(.dark *));

/* Camada 1: primitivos (troque pelos valores do brandbook; oklch) */
:root {
  --raw-marca-500: oklch(0.62 0.19 255);
  --raw-marca-600: oklch(0.54 0.19 255);
  --raw-marca-50:  oklch(0.97 0.02 255);
  --raw-neutro-0:  oklch(1 0 0);
  --raw-neutro-950: oklch(0.15 0.01 255);
  --raw-alerta-500: oklch(0.80 0.16 84);
  --raw-erro-500:  oklch(0.58 0.24 27);
  --raw-dur-rapida: 150ms;
  --raw-dur-base: 250ms;
}

/* Camada 2: papéis (nomes do shadcn + os seus) */
:root {
  --radius: 0.5rem;
  --background: var(--raw-neutro-0);
  --foreground: var(--raw-neutro-950);
  --primary: var(--raw-marca-600);
  --primary-foreground: var(--raw-neutro-0);
  --ring: var(--raw-marca-500);
  --destructive: var(--raw-erro-500);
  --warning: var(--raw-alerta-500);
  --warning-foreground: var(--raw-neutro-950);
  --chart-1: var(--raw-marca-500);
  /* ...card, popover, secondary, muted, accent, border, input, chart-2..5, sidebar-* */
  --duration-fast: var(--raw-dur-rapida);
  --duration-base: var(--raw-dur-base);
}
.dark {
  --background: var(--raw-neutro-950);
  --foreground: var(--raw-neutro-0);
  --primary: var(--raw-marca-500);
  --primary-foreground: var(--raw-neutro-950);
  /* ...só camada 2 muda no escuro */
}

/* Camada 3: ligação com utilitários do Tailwind */
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-ring: var(--ring);
  --color-destructive: var(--destructive);
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
  --color-chart-1: var(--chart-1);
  --font-sans: var(--font-marca);           /* definida pelo next/font no layout */
  --radius-sm: calc(var(--radius) * 0.6);   /* calc sobre camada 2: ok */
  --radius-lg: var(--radius);
  --ease-entrada: cubic-bezier(.16, 1, .3, 1);
}

@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground; }
}
```
- Lista completa de pares: doc 16 §1.3 (ou `npx shadcn@4.22.1 docs` / `theming.mdx`). Cada `x` precisa do seu `x-foreground` com contraste conferido (seção A11y).
- Durações: o Tailwind 4 não tem namespace `--duration-*`; use `duration-[var(--duration-fast)]` (camada 2) e `ease-entrada` (namespace `--ease-*` existe).
- Fonte de marca local: `next/font/local` com `variable: '--font-marca'` no `<html>`; `registry:font` só aceita Google hoje (doc 16 §1.2).
- Tema claro/escuro sem flash: guia 21 (script inline ou `next-themes`, classe `.dark` no `<html>`).

### Passo 3 — Componentes: adicionar, revisar, adaptar
```bash
npx -y shadcn@4.22.1 add button card input field table badge skeleton empty sidebar chart sonner --dry-run
npx -y shadcn@4.22.1 add button card input field table badge skeleton empty sidebar chart sonner
npx -y shadcn@4.22.1 add button --diff      # depois: ver o que mudou no registry vs. sua cópia
```
- Variantes de marca entram no `cva` do próprio componente (ex.: `variant: "marca"` no `button.tsx`), sempre com tokens; padrão repetido com estrutura vira componente em `components/ui/`, não token novo.
- Registro de mudanças: anote no topo do arquivo (ou no MD da pasta) o que foi alterado em relação ao shadcn; é o que torna o `--diff` futuro legível.

### Passo 4 — Registry da marca (distribuir para vários apps)
Repositório GitHub (pode ser privado) com `registry.json` na raiz:
```json
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "marca",
  "homepage": "https://exemplo.com.br",
  "items": [
    {
      "name": "marca-base",
      "type": "registry:base",
      "config": { "style": "marca", "iconLibrary": "lucide", "tailwind": { "baseColor": "neutral" } },
      "dependencies": ["cn", "class-variance-authority", "tw-animate-css", "lucide-react"],
      "registryDependencies": ["utils", "button", "card", "field", "empty", "skeleton"],
      "cssVars": {
        "light": { "primary": "oklch(0.54 0.19 255)", "primary-foreground": "oklch(1 0 0)" },
        "dark":  { "primary": "oklch(0.62 0.19 255)", "primary-foreground": "oklch(0.15 0.01 255)" }
      }
    }
  ]
}
```
```bash
npx -y shadcn@4.22.1 add org/repo-marca/marca-base     # GitHub como registry (sem servidor)
# privado: o CLI usa o login do `gh` ou GH_TOKEN/GITHUB_TOKEN (doc 16 §1.5)
```
- `cssVars` de item de registry levam **valores finais** (oklch), não a camada 1: o projeto que instala não conhece seus `--raw-*`. Se quiser as 3 camadas no destino, distribua também o `globals.css` como `registry:file` [INFERÊNCIA a partir do schema].
- Componentes de terceiros com licença restritiva (React Bits: Commons Clause) **não** entram copiados no registry da marca; referencie `@react-bits/...` em `registryDependencies` (doc 16 §2.1).
- Para um `init` direto do item, `init` aceita "names, url or local path" [LIDO]; o atalho `org/repo/item` no `init` não foi testado [NÃO CONFIRMADO].

### Passo 5 — Vitrine (a prova do sistema)
Rota interna que renderiza cada componente em todas as variantes e estados, nos dois temas:
```tsx
// app/(interno)/design-system/page.tsx — Server Component; só texto e componentes do sistema
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const metadata: Metadata = { title: 'Design system', robots: { index: false, follow: false } };

const swatches = ['background', 'card', 'primary', 'secondary', 'muted', 'accent', 'destructive', 'warning'] as const;

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production' && process.env.DS_VITRINE !== 'on') notFound();
  return (
    <main className="mx-auto grid max-w-6xl gap-12 p-8">
      <section aria-labelledby="cores">
        <h2 id="cores" className="text-xl font-semibold">Cores</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {swatches.map((t) => (
            <li key={t} className="rounded-lg border p-3">
              <div className="h-12 rounded-md border" style={{ background: `var(--${t})` }} />
              <code className="mt-2 block text-sm">--{t}</code>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="botoes">
        <h2 id="botoes" className="text-xl font-semibold">Botões</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button>Primário</Button>
          <Button variant="secondary">Secundário</Button>
          <Button variant="outline">Contorno</Button>
          <Button variant="destructive">Destrutivo</Button>
          <Button disabled>Desabilitado</Button>
          <Badge>Badge</Badge>
        </div>
      </section>
      {/* repetir para: inputs + Field com erro, tabela, Empty, Skeleton, Alert, toasts, sidebar, chart */}
    </main>
  );
}
```
- Uma seção por componente com estados: padrão, hover/foco (descritos), desabilitado, erro, carregando, vazio. A vitrine é onde rodam axe, teclado e screenshot em claro/escuro (Como validar).
- `notFound()` em produção (ou proteja por login); `robots` noindex.

### Passo 6 — Área logada: shell, tabela, filtros, formulários e estados
**Shell:** `npx shadcn@4.22.1 add dashboard-01` (ou `sidebar-*`) como ponto de partida; o `Sidebar` usa os tokens `sidebar-*` (dá para ter menu escuro com conteúdo claro).

**Tabela com filtros na URL (padrão parcimonioso):** paginação e filtro no servidor via `searchParams`; o `<Table>` do shadcn só desenha. TanStack Table v9 (guia Data Table do shadcn) só quando precisa de ordenação/seleção/colunas visíveis no cliente.
```tsx
// app/(app)/pedidos/page.tsx — Server Component (Next 15+/16: searchParams é Promise)
import { Suspense } from 'react';
import { Filtros } from './filtros';
import { TabelaPedidos } from './tabela';
import { Skeleton } from '@/components/ui/skeleton';

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; p?: string }> }) {
  const sp = await searchParams;
  const pagina = Math.max(1, Number(sp.p) || 1);
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Pedidos</h1>
      <Filtros />                                      {/* Client: escreve q/status na URL */}
      <Suspense key={`${sp.q}-${sp.status}-${pagina}`} fallback={<Skeleton className="h-96 w-full" />}>
        <TabelaPedidos q={sp.q} status={sp.status} pagina={pagina} />
      </Suspense>
    </div>
  );
}
```
```tsx
// app/(app)/pedidos/filtros.tsx — Client: filtro vira URL (compartilhável, volta funciona)
'use client';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useTransition } from 'react';
import { Input } from '@/components/ui/input';

export function Filtros() {
  const router = useRouter(); const pathname = usePathname(); const params = useSearchParams();
  const [pendente, startTransition] = useTransition();
  function set(chave: string, valor: string) {
    const next = new URLSearchParams(params);
    valor ? next.set(chave, valor) : next.delete(chave);
    next.delete('p');                                  // filtro novo volta à página 1
    startTransition(() => router.replace(`${pathname}?${next}`, { scroll: false }));
  }
  return (
    <div role="search" className="flex gap-2" aria-busy={pendente}>
      <label className="sr-only" htmlFor="q">Buscar pedidos</label>
      <Input id="q" type="search" defaultValue={params.get('q') ?? ''} placeholder="Buscar…"
             onChange={(e) => set('q', e.currentTarget.value)} />
    </div>
  );
}
```
(Em produção, aplique *debounce* de ~300 ms no `onChange` de busca.)
```tsx
// app/(app)/pedidos/tabela.tsx — Server Component: busca e renderiza; vazio é estado de primeira classe
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { listarPedidos } from '@/lib/dados/pedidos';    // sua camada de dados (fetch/DB), nunca no cliente

export async function TabelaPedidos(props: { q?: string; status?: string; pagina: number }) {
  const { itens, total } = await listarPedidos(props);
  if (itens.length === 0)
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>{props.q ? 'Nenhum pedido encontrado' : 'Ainda não há pedidos'}</EmptyTitle>
          <EmptyDescription>{props.q ? 'Tente outro termo ou limpe os filtros.' : 'Os pedidos aparecem aqui assim que forem criados.'}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  return (
    <Table>
      <TableCaption>{total} pedidos</TableCaption>
      <TableHeader><TableRow><TableHead scope="col">Nº</TableHead><TableHead scope="col">Cliente</TableHead><TableHead scope="col" className="text-right">Valor</TableHead></TableRow></TableHeader>
      <TableBody>
        {itens.map((p) => (
          <TableRow key={p.id}><TableCell>{p.numero}</TableCell><TableCell>{p.cliente}</TableCell>
            <TableCell className="text-right tabular-nums">{p.valorFormatado}</TableCell></TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```
(API do `Empty` conforme a doc do componente; confira com `npx shadcn@4.22.1 docs empty` antes de copiar.)

**Carregando e erro por rota (App Router):** `loading.tsx` com `Skeleton` no formato final (evita CLS, guia 18); `error.tsx` (Client) com mensagem humana + botão "Tentar de novo" (`reset()`), sem stack trace; `not-found.tsx` para registro inexistente.
```tsx
// app/(app)/pedidos/error.tsx
'use client';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
export default function Erro({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Alert variant="destructive" role="alert">
      <AlertTitle>Não foi possível carregar os pedidos</AlertTitle>
      <AlertDescription className="grid gap-3">
        Verifique a conexão e tente de novo. Se continuar, fale com o suporte.
        <Button variant="outline" onClick={reset} className="w-fit">Tentar de novo</Button>
      </AlertDescription>
    </Alert>
  );
}
```
**Formulários:** `Field`/`FieldGroup` (label, descrição, erro ligados ao input) + React Hook Form + zod no cliente, **validação de novo no servidor** (Server Action ou rota), botão com estado pendente e erro no campo (não só em toast). Detalhes de a11y, anti-spam e upload: guia 23; padrões RHF/zod: doc 14.

**Toasts (`Sonner`):** só para confirmação de ação concluída ("Pedido salvo"); erro que exige ação fica no lugar (Alert/Field), porque toast some e não recebe foco.

**Gráficos:** `ChartContainer` + Recharts v3 com `accessibilityLayer`, cores `--chart-1..5`, e o mesmo número em texto/tabela ao lado (o gráfico não é a única fonte da informação).

### Passo 7 — Movimento com parcimônia
| Onde | Pode | Não pode |
|---|---|---|
| Sistema (app e site) | `transition-*` de cor/opacidade/borda em hover/foco com `duration-[var(--duration-fast)]`; abrir/fechar overlay (`tw-animate-css`); skeleton | keyframes decorativos, parallax, scroll suave (Lenis) em app |
| Página pública | 1 fundo **ou** 1 efeito de título no hero + até 2 efeitos abaixo da dobra (React Bits), lazy | efeito em cada seção; texto essencial dentro de canvas/WebGL; cursor custom (guia 24) |
| Área logada | contador (`CountUp`) em KPI, micro-interação de sucesso | fundos animados, texto dividido, marquee, Lenis |

```bash
npx -y shadcn@4.22.1 add @react-bits/CountUp-TS-TW --dry-run   # veja deps antes (ex.: SplitText puxa gsap + @gsap/react)
```
```tsx
// components/marketing/fundo-hero.tsx — efeito pesado só depois do conteúdo, nunca no SSR, com fallback
'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
// caminho/exports conforme o arquivo que o `shadcn add @react-bits/Aurora-TS-TW` gravou
const Aurora = dynamic(() => import('@/components/Aurora'), { ssr: false });

export function FundoHero() {
  const [ligar, setLigar] = useState(false);
  useEffect(() => {
    const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fraco = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduz || fraco) return;
    // Safari não tem requestIdleCallback: testar em window, nunca chamar o identificador solto
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setLigar(true), { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(() => setLigar(true), 300);
    return () => clearTimeout(t);
  }, []);
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_50%_30%,var(--primary)_0%,transparent_70%)] opacity-30">
      {ligar && <Aurora />}
    </div>
  );
}
```
- O gradiente CSS é o fallback (sem JS, reduce, `saveData`); o efeito monta depois do idle. Para efeitos abaixo da dobra, monte por IntersectionObserver (guia 27).
- Antes de usar um componente React Bits, confira se ele está entre os 17 sem reduced-motion (doc 16 §2.3); se estiver, a checagem acima é obrigatória.
- Se a lib tem "pular animação" global (react-spring `skipAnimation`, `MotionConfig reducedMotion`), **loops** precisam parar explicitamente em reduce, ou a página trava (doc 16 §3.3, `useMotionOff`).
- Melhor ainda para fundos: exportar o efeito como vídeo/imagem nas ferramentas do React Bits (Background Studio) e servir `<video muted playsinline poster>` com botão de pausa (guia 18).

### Passo 8 — Layers (GetLayers) no fluxo, se houver licença
1. Explore no site ou peça ao agente com o MCP (`getlayers_plan` → estilo + templates; `getlayers_palettes`/`_fonts` para referência).
2. Peça a versão Next.js (`getlayers_materialize`) numa **branch/pasta separada**, nunca direto no app.
3. Traduza para o sistema: cores e fontes → tokens da camada 2; botões/inputs → componentes do shadcn; 3D/shader → lazy com fallback (passo 7).
4. Rode o checklist 29 e a seção "Como validar" abaixo. A doc do produto não cobre a11y nem reduced-motion (doc 16 §3.4).

### Passo 9 — MCPs e CLIs no Claude Code
`.mcp.json` na raiz do projeto (versionado, sem segredo):
```json
{
  "mcpServers": {
    "shadcn": { "command": "npx", "args": ["-y", "shadcn@4.22.1", "mcp"] }
  }
}
```
- Alternativa: `npx -y shadcn@4.22.1 mcp init --client claude` (grava o `.mcp.json`) ou `claude mcp add shadcn -- npx -y shadcn@4.22.1 mcp`. Confira com `/mcp` dentro do Claude Code.
- Windows nativo: se o servidor não subir, use o *wrapper* `cmd /c` (`"command": "cmd", "args": ["/c", "npx", "-y", "shadcn@4.22.1", "mcp"]`) [NÃO CONFIRMADO nesta sessão; recomendação conhecida da doc do Claude Code].
- Registries que o agente deve enxergar, no `components.json` do app/pacote de UI:
```json
{
  "registries": {
    "@react-bits": "https://reactbits.dev/r/{name}.json",
    "@marca": { "url": "https://registry.exemplo.com.br/r/{name}.json", "headers": { "Authorization": "Bearer ${REGISTRY_TOKEN}" } }
  }
}
```
  Token em `.env.local` (nunca no JSON). Em monorepo, repita a chave `"registries"` no `package.json` da raiz: o MCP roda na raiz e lê registries de lá também (doc 16 §1.5).
- Regras para o agente (cole no `CLAUDE.md`/`AGENTS.md` do projeto):
  1. Buscar antes de gerar: `search_items_in_registries` passando `registries: ["@shadcn", "@marca", "@react-bits"]` (sem `@shadcn` explícito ele não é buscado).
  2. Ver exemplos (`get_item_examples_from_registries`, ex. `"field-demo"`), depois `add --dry-run`, depois `add`.
  3. Em monorepo, rodar o comando com `-c packages/ui` (ou o pacote certo).
  4. Nunca `--overwrite` em componente já adaptado; usar `--diff`.
  5. No fim, `get_audit_checklist` + lint + typecheck do pacote (uma vez, no fim da frente).
- Skill: `npx skills add shadcn/ui` instala uma skill no projeto que injeta `shadcn info --json` no contexto; revise os arquivos que ela grava antes de versionar.
- Atualizado em 2026-10-23 (doc 19): **MCPs de apoio testados** por aperto de mão (`04_recursos/ferramentas/mcp-aperto-de-mao.mjs`) —
  `next-devtools-mcp@0.4.0` (erros/rotas do `next dev` do Next 16), `@playwright/mcp@0.0.83 --headless --isolated` (o
  agente confere a tela a 375 px) e `@upstash/context7-mcp@4.3.0` (docs atuais; não pôr dado do projeto na pergunta).
  Versão fixa e com ≥ 2 semanas de publicação. **Skills de revisão**: `web-design-guidelines` (a original baixa as regras
  da internet a cada uso — fixe uma cópia local) e `vercel-react-best-practices`. **Registries de consulta** além do
  `@react-bits`: `@coss` e `@reui` (doc 17 §6 P6). **CLI numa worktree**: leia os caminhos do `--dry-run`; se saírem
  do repositório, `shadcn view <item>` e escreva à mão (doc 19 §3).
- GetLayers (só plano Full Stack): `/plugin marketplace add textura-agency/getlayers-plugin` e `/plugin install getlayers@getlayers`, ou `.mcp.json` com `"getlayers": { "type": "http", "url": "https://mcp.getlayers.ai/mcp" }` e login pelo `/mcp` [INFERÊNCIA a partir do plugin, doc 16 §3.2].

## Parâmetros recomendados
- CLI fixo: `shadcn@4.22.1` (2026-10) em scripts, docs e `.mcp.json`; suba de versão de propósito, lendo o changelog.
- Base: Base UI em projeto novo; Radix se o projeto já usa (não migre por migrar).
- Contraste: texto ≥ 4,5:1 (≥ 3:1 para texto grande); bordas de input, anel de foco e ícones informativos ≥ 3:1 contra o fundo (WCAG 1.4.11). Confira cada par `x`/`x-foreground` nos dois temas.
- Alvo de toque ≥ 24×24 px (WCAG 2.5.8); em toque, prefira 40-44 px. Linha de tabela 40-48 px; densidade compacta só em telas de dados.
- Durações: 150 ms (estado), 250 ms (overlay), ≤ 400 ms (entrada de seção); easing `cubic-bezier(.16,1,.3,1)`.
- Busca com debounce ~300 ms; skeleton só se o carregamento passar de ~300 ms (evita piscar) [INFERÊNCIA].
- Movimento de marca: ≤ 30 KB gz de animação por página pública, lazy (guia 27); 0 em área logada além do sistema.

## Acessibilidade e reduced-motion
- As primitivas (Base UI/Radix/React Aria) cuidam de foco, ARIA e teclado; o que é seu: contraste dos tokens, textos dos rótulos, ordem do DOM, `scope` em cabeçalho de tabela, `role="search"`, `aria-busy` e mensagens de erro ligadas ao campo.
- Anel de foco: o `outline-ring/50` global precisa de contraste ≥ 3:1; se a cor da marca for clara, use `--ring` mais escuro só para foco.
- Reduced-motion em camadas (guia 15): regra global no CSS (o `shadcn/tailwind.css` só desliga o `shimmer`; o tratamento de reduce no `tw-animate-css` não foi confirmado, doc 16 §1.10), checagem JS antes de montar efeitos, loops parados explicitamente.
- Gráfico: `accessibilityLayer` + dado em texto. Toast não é o único canal de erro. Texto dividido por letra/palavra: `aria-label` no pai (guia 07).
- Dark mode: conferir contraste de novo; `--border`/`--input` com alfa (ex.: `oklch(1 0 0 / 10%)`) podem sumir sobre `--card`.

## Performance
- Área logada: dados em Server Components; Client Components só para interação (filtros, formulários, menus). Não importe React Bits, GSAP, three ou Lenis no layout do app.
- Gráficos (Recharts) e tabelas ricas (TanStack) abaixo da dobra: `next/dynamic` com altura reservada; peso de Recharts **não medido** aqui (dezenas de KB gz [ESTIMADO]).
- Uma base de primitivas só; ícones importados um a um (`lucide-react`).
- Página pública: efeito pesado depois do idle/visível, pausa fora da tela (já presente em 134 componentes React Bits, doc 16 §2.3) e DPR ≤ 2.
- Orçamento e medição: guias 26 e 27.

## Armadilhas
- Rodar `shadcn@latest` em CI/scripts: defaults mudam (Radix → Base UI em 2026-07; `cn` em 2026-09). Fixe a versão e passe `-b` explícito.
- `--overwrite` ou novo `add` em cima de componente adaptado apaga a adaptação; use `--diff`.
- Literal ou `calc()` com primitivo dentro de `@theme inline`: o valor congela e o tema escuro deixa de funcionar.
- Escrever `bg-blue-600` em componente: fura o sistema. Lint/revisão deve barrar cor literal fora da camada 1.
- MCP configurado sem `components.json`: as tools respondem "No components.json found" (ver Estudos de caso).
- Buscar no MCP sem passar `@shadcn` e concluir que "não existe componente".
- Registry de terceiro "degraded" no diretório ou código não revisado: rode `--view` antes.
- Copiar componentes React Bits para dentro do registry da marca (Commons Clause).
- Colar a saída do Layers no app sem traduzir para tokens: duas linguagens visuais e CSS duplicado.
- Filtros só em estado React: link não compartilha, botão voltar quebra; filtro vai na URL.
- Aprendido aplicando num monorepo real (2026-10-23, [MEDIDO]): `shadcn add` rodado dentro de um pacote numa **git worktree** resolveu o alias errado e gravou os arquivos 5 pastas acima (na raiz de outro checkout). Sempre `--dry-run` e `-p src/components`.
- CSP estrita (`style-src` sem `'unsafe-inline'`): `next/image` e o `Toaster` do sonner escrevem atributo `style` e são bloqueados. Use `<img>` com WebP já otimizado e variáveis CSS num seletor (`[data-sonner-toaster]{…}`).
- O foco padrão do shadcn (`ring-ring/50`) com uma cor de marca clara reprova WCAG 1.4.11; use o anel sem transparência.
- Sem modo escuro na marca? Declare `@custom-variant dark (&:is(.dark *));` mesmo assim: sem ele o `dark:` dos componentes segue o tema do sistema operacional.
- App que precisa funcionar sem JS: **não** use `loading.tsx`/Suspense de streaming. O conteúdo chega em segmentos escondidos e só aparece via script.
- Adoção gradual **sem preflight** (CSS legado em `@layer legado`): zere listas nos componentes (`list-none m-0 p-0`) e faça controles herdarem a fonte (`button, input, select, textarea { font: inherit; color: inherit }` no `@layer base`). Sem isso, no WebKit, `<select>` e `<button>` saem em fonte serifada [MEDIDO 2026-10-23].
- Classes de botão aplicadas em `<a>`/`<summary>` fora do componente: passe `buttonVariants(...)` por `cn()`. Cru, o `border-transparent` da base pode vencer o `border-input` da variante, e o botão de contorno fica sem borda [MEDIDO].
- No Next, o `rewrites()` do `next.config` é gravado no build: um build manual sem a env da API aponta para a porta padrão (ex.: e2e com "reaproveitar build" falhando por `ECONNREFUSED`).
- O `--destructive` padrão do shadcn (`oklch(0.577 0.245 27.325)`) reprovou no axe como texto pequeno: 4,39:1 sobre um fundo creme claro, e cerca de 3,9:1 no botão destrutivo de fundo suave. Se a marca não define cor de erro, escureça para algo como `oklch(0.505 0.213 27.518)` (red-700, cerca de 5,9:1) [MEDIDO 2026-10-23].
- Para medir a11y de área logada: login uma vez pelo formulário, credencial só por variável de ambiente, `setBypassCSP` só na aba de teste e axe-core com as tags WCAG 2.2 A/AA. Faça sempre uma prova negativa: uma página com `<img>` sem `alt` precisa reprovar.

## Como validar/medir
- `npx shadcn@4.22.1 info --json`: base, estilo, aliases e componentes instalados batem com o esperado.
- `npx shadcn@4.22.1 add <item> --dry-run` / `--view`: revisar deps e arquivos antes de gravar (React Bits, terceiros).
- Vitrine: teclado (Tab em todos os controles, foco visível), axe via Playwright (doc 14), screenshot em claro e escuro, `page.emulateMedia({ reducedMotion: 'reduce' })` sem animação e sem travar.
- Contraste: ferramenta de contraste em cada par de tokens, nos dois temas (não medido neste estudo).
- `next build` + bundle analyzer: a rota do app não contém GSAP/three/ogl; peso por rota no orçamento (guias 26 e 27).
- MCP: no Claude Code, `/mcp` lista `shadcn` conectado; pedir "liste os itens do @react-bits" deve trazer resultados.

## Checklist
- [ ] `components.json` com `cssVariables: true`, base escolhida e CLI com versão fixa.
- [ ] Tokens em 3 camadas; tema escuro sobrescreve só a camada 2; nenhum literal fora da camada 1.
- [ ] Todos os pares `x`/`x-foreground` com contraste conferido em claro e escuro; anel de foco ≥ 3:1.
- [ ] Vitrine com todos os componentes e estados, `noindex`, fora do ar em produção.
- [ ] Registry da marca publicado (GitHub ou URL) e instalável por outro app.
- [ ] Tabelas com filtro/paginação na URL; estados vazio, erro, carregando e não encontrado em cada rota de dados.
- [ ] Formulários com `Field`, validação no servidor, erro no campo, botão pendente.
- [ ] Movimento: área logada sem efeitos de marca; páginas públicas com ≤ 3 efeitos lazy, fallback e reduced-motion.
- [ ] `.mcp.json` com shadcn versionado; registries declarados; regras do agente no `CLAUDE.md`/`AGENTS.md`.
- [ ] Licenças anotadas (shadcn MIT; React Bits MIT + Commons Clause; GSAP Standard No Charge; GetLayers termos próprios).

## Estudos de caso
- **Site estudado A** (doc 02 §2, doc 03): tokens no formato shadcn de Tailwind 3 (canais HSL sem `hsl()`, `hsl(var(--primary)/.16)` para glow). Hoje o shadcn usa oklch completo + `@theme inline`; o alfa sai de `color-mix()` ou `oklch(... / a)` (doc 16 §6).
- **Starter público do GetLayers** (`05_terceiros/repos_ref/getlayers-next16-claude-starter`, Next 16.3.7 + React 19.3.0 + Tailwind 4.3.3): tokens em 3 camadas com regra "literal só na camada 1", movimento só por springs com exceção de `transition-*` por token, `useMotionOff` para não travar a página em reduced-motion, regras do agente por caminho (`.claude/rules/*.md` com `paths:`) e QA por script (Lighthouse, axe, motion, WebKit). É a referência para os passos 2, 7 e 9.
- **Produto real** (monorepo Next 16.4.2 + React 19.3.0 + Tailwind ^4, a mesma combinação testada no doc 16 §5; só leitura em 2026-10-23; identidade do produto omitida, MANIFESTO §3). O `.mcp.json` da raiz registrava `shadcn` (`npx -y shadcn@latest mcp`), mas **não havia `components.json`** em nenhum app; as tools do MCP respondem "No components.json found". Caminho sugerido: criar o pacote de UI com `npx -y shadcn@4.22.1 init --monorepo` (ou `-c packages/ui`), aplicar os tokens do brandbook pelo passo 2, publicar o `registry:base` da marca (passo 4), declarar `@react-bits` e o registry da marca no `components.json` do pacote e na chave `"registries"` do `package.json` da raiz, e fixar a versão do CLI no `.mcp.json` (passo 9).
  **Aplicado em 2026-10-23** (num ramo do produto; guia do sistema de design no próprio produto) [MEDIDO]:
  - pacote de UI com 21 componentes shadcn adaptados e 8 componentes próprios sem JS (tabela que ordena e pagina por URL, confirmação com `<details>`, layout com menu `<details>`);
  - logos por fundo, com os PNG convertidos de 33–758 KB para WebP de 11–58 KB;
  - vitrine de componentes em uma porta local;
  - adoção gradual sem mexer no HTML das telas: o CSS da v1 foi para `@layer legado` entre o base e os utilitários do Tailwind, sem preflight, com as variáveis antigas apontando para os tokens. Ordem de camadas conferida no build; CSS final de 13,8 KB gz;
  - resultados: e2e 6/6; axe ao longo do tempo com 0 falhas na página de entrada; `next/font/google` funcionou dentro do pacote transpilado;
  - pendente: no WebKit (Playwright, Windows) há um aviso de CSP que já existia antes e os pesos da fonte não aparecem — conferir em Safari real.

  Scripts de QA do starter do GetLayers (Unlicense) absorvidos na pasta de QA do produto; a sonda WebKit dele é de canvas e foi trocada por uma prova de fumaça própria.

## Fontes
Doc 16 (todas as seções; lido, contado e testado em 2026-10-23); docs 02 §2, 08 §4, 14 (forms/axe/Playwright), 15 §1.3/§1.7/§1.8. Guias 07, 15, 16, 18, 21, 23, 24, 26, 27, 28, 29.
Repos: `05_terceiros/repos_ref/shadcn-ui` (`apps/v4/content/docs/(root)/{cli,theming,components-json,mcp,skills}.mdx`, `docs/registry/{registry-item-json,examples,github}.mdx`, `docs/components/base/{chart,data-table,empty}.mdx`, `packages/shadcn/src/mcp/index.ts`, `packages/registry/src/registry/{search,api}.ts`), `05_terceiros/repos_ref/react-bits` (`LICENSE.md`, `jsrepo.config.ts`, `src/ts-tailwind/**`), `05_terceiros/repos_ref/getlayers-next16-claude-starter` (`.claude/rules/{design-tokens,motion}.md`, `src/hooks/use-motion-off.ts`), `05_terceiros/repos_ref/getlayers-getlayers-plugin`.
Sites (2026-10-23): ui.shadcn.com (`/llms.txt`, `/docs/mcp`, `/blocks`, `/r/registries.json`), reactbits.dev (`/llms.txt`, `/get-started/mcp`), getlayers.ai (`/mcp`, `/pricing`, `/docs`, `/terms-of-use`).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Cor](../design/conceitos/02-cor.md) — Design gráfico
- [História e direção estética](../design/conceitos/17-historia-e-direcao-estetica.md) — Design gráfico
- [Sistema de design: do brandbook aos tokens](../design/conceitos/46-sistema-de-design.md) — Branding
- [Consistência e arquitetura de marca](../design/conceitos/47-consistencia-e-arquitetura-de-marca.md) — Branding
<!-- indice:fim -->
