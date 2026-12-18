# Comum aos chats da reorganização de Eventos (Admin IOCUS)

## 1. Contexto
Você é um chat do Claude Code na VPS da Sintetica, parte de uma frota que reorganiza a seção **Eventos** do Admin da IOCUS Park (Next.js 16 + Tailwind v4 + shadcn em `admin/`; remodelado hoje no brandbook da IOCUS, com a Planta dos salões publicada; tudo em produção e usado todo dia no balcão).
Pedido do Gabriel (dono), na frase dele: "A seção de eventos atualmente tem 11 páginas, isso é uma lista muito longa. Tudo que temos em Reservas, Agenda e Salões poderia ficar numa página só; tudo que temos no mapa visual que você criou pode ficar numa só página de 'Mapa'; tudo que tem em adicionais, preços, as configurações de salões que tínhamos na página de salões, a página de horários e regras, a página de cardápio e suas configurações, tudo isso poderia estar numa só página de 'Parâmetros'; a página de check-in deveria ser a primeira e ela deveria ter a opção de buscar o nome do cliente convidado (do mesmo jeito que o outro PDV geral também tem, para não precisar necessariamente de QR Code ou token sempre); a seção de reembolsos pode ficar separada mas ter também dados financeiros de faturamento por evento e chamar 'Faturamentos' (porque aí ela pode ter os reembolsos dentro dela); todos os leads que chegam do site (do formulário, que já está conectado no site) precisam ir para uma página dentro dos eventos, de CRM, simples, com cards dos usuários, o evento dele, as características (o que é atualmente essa página de 'Solicitações' vira 'CRM'). [...] toma MUITO cuidado para não estragar nenhuma função nem API e testa funcionamento sempre."

## 2. O destino (barra lateral de Eventos, nesta ordem)
| item | rota nova | junta |
|---|---|---|
| Check-in | `/parties/checkin` (fica onde está, vira o 1º item) | check-in do evento + **busca pelo nome do convidado** |
| Reservas | `/parties/reservations` | Reservas + Agenda + o que de Salões é sobre reservas |
| Mapa | `/parties/mapa` | a Planta dos salões (foco salões e foco mesas) |
| CRM | `/parties/crm` | o que hoje é "Solicitações" (`/leads`, leads do formulário do site) em cards |
| Faturamentos | `/parties/faturamentos` | faturamento por evento + Reembolsos |
| Parâmetros | `/parties/parametros` | Adicionais, Preços, cadastro/config de Salões, Horários e regras, Cardápio e suas configurações |

As rotas antigas **continuam funcionando** como redirecionamento para a página e a aba novas (com query, ex. `/parties/pricing` → `/parties/parametros?secao=precos`), porque há links, favoritos e notificações apontando para elas. Permissões: cada aba/seção mantém a permissão que a página antiga tinha (ex.: Preços é `parties.pricing`, Reembolsos é `parties.refunds`, CRM é `leads.manage`); a página nova aparece se o usuário tem a permissão de pelo menos uma das abas dela e só mostra as abas que ele pode ver.

## 3. Regras de trabalho
Leia `/home/sintetica/build/iocus-admin/briefs/_comum.md`: valem as seções 2 (fontes), 3 (o que não pode quebrar), 4 (como trabalhar), 6 (alto nível e **registro de reversão**, aqui em `admin/docs/eventos/REGISTRO_<seu-slug>.md`) e 7 (evitar). Contrato visual: `admin/docs/DESIGN_REMODELAGEM.md`; peças: `admin/public/brand/` e `admin/public/brand/planta/`; a planta: `admin/docs/planta/README.md`.
- **Mover, nunca perder**: antes de mexer, liste cada função das páginas que você junta (ação, campo, coluna, filtro, diálogo, estado, permissão, link). Componentes existentes são **movidos ou reaproveitados como estão** (mesmas chamadas de `src/api`, mesmas chaves de query, mesma validação); você muda composição e navegação, não lógica.
- **Backend e API não mudam.** Dados novos (faturamento por evento, busca de convidado) saem de endpoints que já existem; se faltar algo de verdade, registre no MD como "pedido ao backend" e faça o possível com o que existe.
- Só os arquivos da sua fronteira (tabela no seu brief). A barra lateral e os redirecionamentos das rotas antigas são do chat de Integração (onda 2), exceto quando o seu brief disser outra coisa.
- Commits pequenos na sua branch, terminando com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; sem push, sem PR.
- **Teste sempre** na bancada (`/home/sintetica/build/iocus-admin/bancada/LEIA.md`): Supabase e backend compartilhados (porta 8090, não pare nem resete), o seu `next start` numa porta só sua (indicada no seu brief). Use o roteiro `admin/e2e/bancada/varredura.mjs` (clica em tudo) nas suas rotas antes e depois, e o `comparar.mjs` para provar que nenhuma função sumiu.
- Execução sem parar e sem perguntar; decida pelo código e pelo pedido e registre a decisão.

## 4. Entrega
`admin/docs/eventos/<seu-slug>.md`: tabela "função antiga → onde está agora → como foi conferida", decisões, pedidos ao backend (se houver). Commite.
