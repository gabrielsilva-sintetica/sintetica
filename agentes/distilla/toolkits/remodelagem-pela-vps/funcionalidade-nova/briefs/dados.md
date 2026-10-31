# Chat "IOCUS Planta · Regras e dados de reserva" (onda 1)
Leia antes `/home/sintetica/build/iocus-admin/eventos/briefs/_comum.md` e siga tudo.

## 1. Papel
Você é o dono das **regras e dos dados**: lê o backend e o Admin e entrega a camada que a planta consome, sem mudar o backend.

## 2. Tarefas
A. **Leitura das regras** em `backend/src/modules/parties/` e nas migrations: salões (capacidade, ativo, buffers antes/depois), horários de início e duração, disponibilidade (`getAvailability`, `getHallCalendar`), multi-salão (como uma reserva usa 2+ salões, regra de quantidade → nº de salões, vizinhança), mesas (`party_reservation_tables` e tudo o que a tela `parties/tables` usa: como mesas se ligam a salões e reservas, junção e separação), pacotes e preço (price preview), status de reserva, sinal, reagendar, trocar salões (`changeReservationHalls`), cancelar. Escreva `admin/docs/planta/REGRAS.md` com cada regra **citando arquivo e linha**, e as diferenças em relação às frases do print (ex.: "acima de 7 já usa 2 lounges": confirme no código o que de fato existe).
B. **Mapa lounge ↔ salão**: os 7 lounges da planta, da esquerda para a direita, ligados aos salões cadastrados (`listHalls`). Se o cadastro tiver outra forma (menos ou mais salões, outros nomes), faça o mapa configurável por código (`admin/src/lib/planta/mapa-saloes.ts`, casando por nome/ordem) com fallback que mostra salão sem posição numa faixa à parte; nunca esconda salão.
C. **Hooks** em `admin/src/api/planta.ts` (e `admin/src/lib/planta/`), por adição, com chaves TanStack próprias: `usePlantaDia(data)` (salões + reservas do dia + disponibilidade por horário + ocupação), `useMesasDaPlanta(data)` (mesas por lounge e por reserva, no formato que a planta desenha), `usePlantaPeriodo(de, ate)` (para calendário e mapa de calor), `sugerirLounges(nConvidados, horario)` (aplica a regra do sistema para dizer quantos e quais lounges vizinhos livres), e as mutações reaproveitando as funções que as telas atuais usam (fluxo de reserva da equipe, `changeReservationHalls`, `rescheduleReservation`, `cancelReservation`), invalidando também as chaves de festa das telas atuais para tudo ficar coerente.
D. **Testes** de unidade das regras portadas para o front (sugestão de lounges, junção, conflito de horário com buffer) e de integração na bancada (porta 3102), com uma semente que imita a planta (7 salões) **só na bancada**: `/home/sintetica/build/iocus-admin/eventos/semear-planta.mjs` (idempotente, no estilo de `bancada/semear.mjs`), mais algumas reservas em dias próximos, inclusive uma que use 2 lounges.

## 3. Fronteira
`admin/src/api/planta.ts`, `admin/src/lib/planta/**`, testes, `admin/docs/planta/**` e a semente da bancada. Nada de backend, nada de UI.

Slug: `dados`.
