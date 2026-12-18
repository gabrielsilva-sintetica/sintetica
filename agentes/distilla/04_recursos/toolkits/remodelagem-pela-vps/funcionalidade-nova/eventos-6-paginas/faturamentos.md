# Chat "IOCUS Eventos · Faturamentos" (onda 1, porta 3114)
Leia antes `/home/sintetica/build/iocus-admin/eventos2/briefs/_comum.md` e siga tudo.

## 1. Papel
Você cria **Faturamentos** (`/parties/faturamentos`): os dados financeiros por evento, com os **Reembolsos** dentro.

## 2. Tarefas
- **Faturamento por evento**: para cada festa do período, valor contratado, sinal, pago, a receber, meio de pagamento, reembolsado e líquido; totais do período no topo (faturado, recebido, a receber, reembolsado), filtros de período, status e salão, busca pelo cliente, exportar (CSV/XLSX como as outras telas do Admin já fazem). Os dados vêm do que já existe (`listAllReservations`, detalhe da reserva, `getPartyDashboard`, endpoints de festa em `admin/src/api/finance.ts` e `parties.ts`); dinheiro sempre em centavos pelos formatadores de `src/lib/money.ts`. Se faltar endpoint para algum número, mostre o que dá com o que existe e registre o "pedido ao backend".
- Clicar numa festa abre o detalhe que já existe (pagamentos, registrar pagamento).
- **Reembolsos**: tudo o que `/parties/refunds` tem hoje (pendentes, com falha, feitos, reembolsar pelo gateway, marcar como reembolsado, permissão `parties.refunds`) numa aba de Faturamentos. Ao final, troque `parties/refunds/page.tsx` por redirecionamento para `/parties/faturamentos?aba=reembolsos` (preservando a query).

## 3. Fronteira
Seus arquivos: `admin/src/app/(dashboard)/parties/faturamentos/**` (novo), `parties/refunds/**`, `admin/src/components/parties/faturamentos/**` (novo), e adições em `src/api`/`src/lib` (só adicionar).

Slug: `faturamentos`.
