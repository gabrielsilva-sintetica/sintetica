# Chat "IOCUS Planta · Tela de Salões e Mesas e conferência" (onda 2)
Leia antes `/home/sintetica/build/iocus-admin/eventos/briefs/_comum.md` e siga tudo. Sua branch já tem mescladas as entregas do Motor, dos Dados e do Ateliê: leia `admin/docs/planta/motor.md`, `dados.md`, `REGRAS.md`, `atelie-planta.md` e `admin/public/brand/planta/ELEMENTOS.md`.

## 1. Papel
Você monta a **tela da planta** e fecha a funcionalidade de ponta a ponta, em altíssimo nível.

## 2. Onde a planta vive (esclarecimento do Gabriel: "essa visualização vai trabalhar para a seção de salões e mesas")
- A planta é a **visualização principal das seções que já existem**: **Salões** (`admin/src/app/(dashboard)/parties/halls/page.tsx`) e **Mesas** (`admin/src/app/(dashboard)/parties/tables/page.tsx`). Leia as duas antes de tudo e liste cada função delas (cadastro/edição/ativação de salão, capacidade, buffers, mesas por reserva, etc.).
- Em **Salões**: a planta no topo mostra os salões no lugar real, com capacidade, estado do dia e reservas; clicar num lounge abre o salão (as ações de cadastro e edição que já existem continuam lá, a um clique) e permite criar reserva nele. A lista/tabela atual continua disponível (ex.: alternância Planta | Lista).
- Em **Mesas**: a planta mostra as mesas e cadeiras de cada lounge, quantas pessoas, a junção e separação de mesas/lounges e as mesas de cada reserva (`party_reservation_tables`), com as ações que a tela de Mesas já tem feitas sobre a planta. A visão atual continua disponível.
- Um componente de página compartilhado (`admin/src/components/parties/planta/PlantaPagina.tsx`) serve as duas seções com o foco certo (salões ou mesas). Rota própria não é necessária; se ajudar, `parties/planta` só redireciona para Salões.
- **Nenhuma função atual de Salões e Mesas pode sumir.**
- **Toda informação que Salões e Mesas já mostram vai para dentro da visualização** (pedido do Gabriel: "Todas as informações que já tem em cada um, eu quero nessa visualização criativa, em alto nível, gere quantos componentes precisar"). Faça o inventário campo a campo das duas telas (cada coluna, badge, número, status, preço, buffer, horário, capacidade, mesa, reserva) e dê a cada um um lugar na planta ou nos componentes dela: cartão de foco do lounge, ficha lateral, legenda viva, indicadores, sobreposições na mesa, mapa de calor, linha do tempo. Crie quantos componentes forem necessários em `admin/src/components/parties/planta/` e entregue no MD a tabela "informação da tela antiga → onde está na planta".

## 2b. A visualização
- Topo: seletor de dia (calendário com marcação de ocupação por dia) e **linha do tempo do dia** com os horários de início do sistema; arrastar o cursor do tempo anima a planta (lounges acendem e apagam conforme reservas e buffers).
- Centro: `PlantaSalao` com os dados reais; indicadores (lounges livres, convidados do dia, festas, ocupação %).
- Lateral (gaveta no celular): detalhes do lounge/reserva em foco (aniversariante, cliente, horário, convidados, pacote, status de pagamento) e as ações que já existem no sistema (abrir reserva, reagendar, trocar salões, cancelar, check-in da festa), chamando o que já existe.
- **Criar reserva pela planta**: clique num lounge livre (ou selecione vizinhos) + horário → painel de nova reserva já preenchido (salões, data, horário); o nº de convidados sugere e ajusta os lounges pela regra do sistema (ao passar do limite, a junção acontece na planta, animada); preço pelo price preview existente; confirmação pelo mesmo fluxo e endpoint de reserva da equipe que o Admin já usa; sucesso com a celebração do Ateliê e a planta atualizada.
- Mover/trocar: arrastar uma reserva para outro lounge livre abre a troca de salões (`changeReservationHalls`) pelo fluxo existente, sem trava nova.
- Estados vazio, carregando (skeleton com o desenho da planta) e erro; 1440, 768 e 375; claro e escuro.

## 3. Conferência
- Bancada (porta 3102): rode o roteiro existente em `admin/e2e/bancada/` para as rotas de festa e escreva `admin/e2e/bancada/planta.mjs` que, com a semente da planta, cria reserva num lounge, cria reserva que ocupa 2 lounges, troca de lounge, reagenda e cancela, conferindo que Agenda, Reservas, Salões e Mesas mostram o mesmo; e um "antes × depois" de Salões e Mesas com `comparar.mjs` provando que nenhuma função dessas duas telas sumiu.
- `npx tsc --noEmit`, `npm test`, lint sem erro novo e o `next build` do `_comum.md` verdes.
- Polimento 5x da Distilla de verdade, olhando as capturas em 1440, 768 e 375.

## 4. Entrega
`admin/docs/planta/README.md` (como usar, rotas, arquivos, regras, como voltar) e o registro consolidado `admin/docs/planta/REGISTRO_DE_MUDANCAS.md` (voltar tudo, por área, por commit).

Slug: `tela-planta`.
