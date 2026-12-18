# Chat "IOCUS Eventos · CRM de festas" (onda 1, porta 3115)
Leia antes `/home/sintetica/build/iocus-admin/eventos2/briefs/_comum.md` e siga tudo.

## 1. Papel
Você cria o **CRM** de Eventos (`/parties/crm`): o que hoje é "Solicitações" (`/leads`, alimentado pelo formulário de orçamento do site), em cards.

## 2. Tarefas
- Leia o caminho completo do lead: o formulário do site (`site/src/components/reservas/quote-form.tsx`, `site/src/lib/leads-form.ts`, `site/src/api/leads.ts`), o módulo `backend/src/modules/leads/` (SPEC) e o Admin (`admin/src/api/leads.ts`, `/leads`, `/leads/[id]`, `/parties/leads`). Confirme que **todo** lead do formulário aparece no CRM (mesma fonte, sem filtro que esconda algum).
- **Cards simples**: um card por lead com o nome do cliente, contato, o evento dele (data desejada, nº de pessoas, tipo/pacote, o que o formulário captura), as características que o lead tem (etapa, responsável, origem, retorno marcado, cliente vinculado, proposta), em colunas por etapa (o mesmo conjunto de etapas que o sistema já tem; mover de coluna chama a mesma atualização de etapa que existe) e alternância para lista. Busca e filtros (etapa, responsável, período, origem).
- Clicar no card abre o detalhe que já existe (`/leads/[id]`: registro, retorno, vínculo, proposta) ou uma gaveta com ele, sem perder nada do detalhe.
- `/leads` e `/leads/[id]` **continuam funcionando** (podem ser usados por outros pontos do Admin e por notificações); `/parties/leads` vira redirecionamento para `/parties/crm`.

## 3. Fronteira
Seus arquivos: `admin/src/app/(dashboard)/parties/crm/**` (novo), `parties/leads/**`, `admin/src/components/parties/crm/**` (novo) e adições em `src/api`/`src/lib`. Não edite `/leads` nem `site/` nem o backend.

Slug: `crm`.
