# Chat "IOCUS Eventos · Navegação, redirecionamentos e conferência" (onda 2, porta 3116)
Leia antes `/home/sintetica/build/iocus-admin/eventos2/briefs/_comum.md` e siga tudo. Sua branch já tem mescladas as entregas da onda 1: leia `admin/docs/eventos/{reservas-mapa,parametros,checkin,faturamentos,crm}.md`.

## 1. Papel
Você fecha a reorganização: navegação, redirecionamentos, coesão e a prova de que nenhuma função nem API quebrou.

## 2. Tarefas
1. **Barra lateral de Eventos** (`admin/src/components/layout/`): exatamente Check-in, Reservas, Mapa, CRM, Faturamentos, Parâmetros, nessa ordem, com ícones coerentes e as permissões da seção 2 do `_comum.md`. Atalhos e buscas do Admin (paleta de comandos, cabeçalho, notificações, links internos) apontando para as rotas novas.
2. **Redirecionamentos**: toda rota antiga de Eventos (`/parties`, `/parties/agenda`, `/parties/halls`, `/parties/tables`, `/parties/planta`, `/parties/addons`, `/parties/pricing`, `/parties/schedule`, `/parties/menu`, `/parties/refunds`, `/parties/leads`) leva à página e aba novas, preservando a query; confira os que a onda 1 já fez e faça os que faltam. Procure links para as rotas antigas em todo `admin/src` (e no backend, em links de notificação/e-mail, só para listar no MD; backend não muda) e troque os do Admin.
3. **Coesão**: cabeçalhos, abas, indicadores e estados no mesmo padrão nas seis páginas; elimine duplicação entre as entregas; polimento 5x da Distilla olhando capturas em 1440, 768 e 375, claro e escuro.
4. **Conferência**: na bancada, `varredura.mjs` em todas as rotas de Eventos (novas e antigas, que agora redirecionam) e em `/leads`; `comparar.mjs` entre "antes" (rode na `main` atual numa worktree temporária, porta 3117) e "depois", provando que **cada função** das 11 páginas antigas continua alcançável; fluxos de ponta a ponta: nova reserva, pagamento em dinheiro, reagendar, trocar salão, cancelar e reembolsar, check-in por QR/token e **por nome**, criar/editar salão, adicional, preço (publicar), horário, cardápio (grupo e item), lead do site até o card do CRM (crie um lead pelo endpoint público do formulário na bancada), mover etapa, abrir detalhe, exportar faturamento. `npx tsc --noEmit`, `npm test`, lint sem erro novo e o `next build` do `_comum.md` verdes.

## 3. Entrega
`admin/docs/eventos/README.md` (o mapa novo: página → abas → de onde veio cada coisa; rotas antigas → novas) e `admin/docs/eventos/REGISTRO_DE_MUDANCAS.md` (voltar tudo, por página, por commit). Escreva também o relatório da conferência (`admin/docs/eventos/CONFERENCIA.md`).

Slug: `integracao-eventos`.
