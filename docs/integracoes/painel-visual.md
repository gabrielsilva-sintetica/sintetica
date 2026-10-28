# Integração — Acabamento Visual e Padrões de Interface (B7)

> Guia para as telas da Onda B (`/chat`, `/projetos`, `/agentes`, `/execucoes`, `/colab`, `/continuidade`, `/conexoes`, `/custos`).
> Todas as novas telas constroem em cima dos componentes aditivos criados na branch B7, exportados por `@painel/ui`.

---

## 1. Princípios e Regras de Ouro
1. **Tema escuro da marca (`dark-only`):** superfícies (`#000000`, `#0a0a0c`, `#111114`, `#17171c`), linhas (`rgba(255,255,255,0.08)`), roxo escasso (`#a855f7`) apenas para ação primária e ativo.
2. **Apenas UMA ação primária por tela:** use `variant="primary"` no `PageHeader` para a intenção principal; todas as outras ações usam `secondary`, `outline` ou `ghost` (Conceito 08 do repositório de frontend).
3. **Alvos de toque ≥ 44 px:** todo elemento interativo (botões, abas, links de navegação, itens de filtro) possui dimensões mínimas de 44 × 44 px para conformidade móvel.
4. **Sem rolagem horizontal:** de 320 px a 1440 px, nenhuma tela ou cartão deve transbordar a viewport horizontalmente. Tabelas utilizam container queries (`@container`) ou rolagem interna com sombra.
5. **Acessibilidade:** todos os títulos respeitam a hierarquia `h1` → `h2` → `h3` (sem pular níveis). Números e métricas utilizam `tabular-nums`. Textos respeitam `text-wrap: balance` (títulos) e `text-wrap: pretty` (parágrafos).

---

## 2. Como as telas da Onda B devem usar os componentes

### 2.1 `PageHeader`
Cabeçalho padronizado da página com hierarquia `h1`, migalhas, descrição e a **única** ação primária da tela.
```tsx
import { PageHeader, Button } from '@painel/ui';

<PageHeader
  title="Projetos e Demandas"
  description="Gestão de fluxos operacionais, pacotes de trabalho e tarefas atribuídas a agentes."
  breadcrumbs={[{ label: 'Painel', href: '/' }, { label: 'Projetos' }]}
  primaryAction={<Button variant="primary">Nova Demanda</Button>}
/>
```

### 2.2 `FilterBar` e `useUrlFilters`
Barra de filtros que se transforma em gaveta `<details>` nativa e acessível em telas móveis, com chips removíveis e sincronização automática na URL.
```tsx
import { FilterBar, useUrlFilters, Input, Button } from '@painel/ui';

const { filters, setFilter, clearFilters } = useUrlFilters({ status: '', agente: '' });
<FilterBar
  activeFilters={filters.status ? [{ key: 'status', label: 'Estado', value: filters.status }] : []}
  onRemoveFilter={() => setFilter('status', '')}
  onClearAll={clearFilters}
>
  <Input placeholder="Filtrar por nome..." value={filters.status} onChange={(e) => setFilter('status', e.target.value)} />
</FilterBar>
```

### 2.3 `DataTable`
Tabela com cabeçalho fixo (`sticky`), 1ª coluna fixa, sombras indicativas de rolagem e modo cartão automático via container query em telas estreitas.
```tsx
import { DataTable } from '@painel/ui';

<DataTable
  columns={[
    { key: 'titulo', header: 'Tarefa' },
    { key: 'agente', header: 'Agente Responsável' },
    { key: 'status', header: 'Situação' },
  ]}
  data={tarefas}
  keyExtractor={(t) => t.id}
/>
```

### 2.4 `StatTile`
Cartão de métricas e KPIs com números tabulares, variação comparativa e sparkline SVG acessível com gradiente sutil.
```tsx
import { StatTile } from '@painel/ui';

<StatTile
  title="Custo Acumulado"
  value="R$ 380,40"
  delta={{ value: "-R$ 54,00 cache", trend: "up" }}
  sparklineData={[120, 180, 240, 310, 380.4]}
/>
```

### 2.5 `EmptyState`
Estado vazio tipado com as ilustrações oficiais vetorizadas da A6 (`primeiro-uso`, `sem-resultados`, `sem-acesso`, `aguardando`).
```tsx
import { EmptyState } from '@painel/ui';

<EmptyState
  type="primeiro-uso"
  title="Nenhum agente em execução"
  description="Inicie um ciclo de trabalho no Chat ou despache um pacote pelo Grok Bot."
  actionLabel="Abrir Chat"
  onAction={() => window.location.href = '/chat'}
/>
```

### 2.6 `ErrorState`
Exibição de erro humanizada com ilustração da A6, código técnico opcional e botão "Tentar de novo" (sem despejo de stack trace).
```tsx
import { ErrorState } from '@painel/ui';

<ErrorState
  title="Falha ao carregar tarefas"
  message="Não foi possível sincronizar as tarefas com o banco de dados."
  code="ERR_SUPABASE_QUERY_TIMEOUT"
  onRetry={() => recarregarDados()}
/>
```

### 2.7 `LiveBadge`
Indicador de estado em tempo real com ponto pulsante para conexões e agentes (`connected`, `busy`, `reconnecting`, `error`, `offline`).
```tsx
import { LiveBadge } from '@painel/ui';

<LiveBadge status="busy" label="Grok Bot Processando" />
```

### 2.8 Registro Dinâmico de Comandos na Paleta (Ctrl/⌘+K)
Telas da Onda B podem registrar atalhos e comandos contextuais que aparecem na paleta de comandos do operador enquanto a tela estiver montada.
```tsx
import { useEffect } from 'react';
import { registerCommands } from '@painel/ui';

useEffect(() => {
  return registerCommands([
    {
      id: 'cmd-novo-chat',
      label: 'Criar nova conversa com agente',
      category: 'ações',
      shortcut: 'n',
      onSelect: () => iniciarNovaSessao(),
    },
  ]);
}, []);
```
