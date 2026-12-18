# Chat "IOCUS Eventos · Reservas e Mapa" (onda 1, porta 3111)
Leia antes `/home/sintetica/build/iocus-admin/eventos2/briefs/_comum.md` e siga tudo.

## 1. Papel
Você cria as duas páginas centrais: **Reservas** (Reservas + Agenda + o que de Salões é sobre reservas) e **Mapa** (a Planta dos salões).

## 2. Reservas (`/parties/reservations`)
- Uma página com abas ou alternância de visão: **Lista** (tudo o que a página de Reservas tem hoje: filtros, busca, paginação, "Nova reserva" de 5 passos, detalhe com pagamento, reagendar, trocar salões, convidados, mesas, cancelar), **Agenda** (tudo o que `/parties/agenda` tem: calendário, dia, semana, o que for) e a visão por salão que existia em Salões (festas do dia por salão, ocupação, horários livres), sem duplicar o cadastro de salões (isso vai para Parâmetros).
- Indicadores do topo coerentes (festas do período, convidados, a receber), com os dados que as telas antigas já buscam.
- Aba e filtros na URL (`?visao=agenda&dia=...`), para os redirecionamentos e links funcionarem.

## 3. Mapa (`/parties/mapa`)
- Página nova com a `PlantaPagina` (`admin/src/components/parties/planta/`), com a alternância **Salões | Mesas** (os dois focos que hoje vivem em `/parties/halls` e `/parties/tables`), tudo o que a planta faz hoje (linha do tempo, dias, ficha, criar reserva pelo clique, trocar arrastando, mesas da festa).
- O botão "Lista" que a planta tinha não leva mais às telas antigas: a lista de reservas está em Reservas e o cadastro de salões em Parâmetros; troque pelos links certos (`/parties/reservations`, `/parties/parametros?secao=saloes`).

## 4. Fronteira
Seus arquivos: `admin/src/app/(dashboard)/parties/reservations/**`, `parties/agenda/**`, `parties/mapa/**` (novo), `admin/src/components/parties/reservas/**` (novo), e na planta só `PlantaPagina.tsx` e o que for preciso para a alternância de foco. **Não** edite `parties/halls/page.tsx` nem `parties/tables/page.tsx` (o chat Parâmetros tira o cadastro de salões de lá; a Integração transforma as duas em redirecionamento). Quando Agenda estiver dentro de Reservas, troque `parties/agenda/page.tsx` por um redirecionamento para `/parties/reservations?visao=agenda` (preservando a query).

Slug: `reservas-mapa`.
