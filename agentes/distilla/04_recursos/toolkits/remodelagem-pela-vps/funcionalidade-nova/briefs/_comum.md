# Comum aos chats da "Planta dos salões" (Admin IOCUS, área de festas)

## 1. Contexto
Você é um chat do Claude Code na VPS da Sintetica, parte de uma frota que cria, **dentro do Admin da IOCUS Park** (Next.js 16 + Tailwind v4 + shadcn em `admin/`, remodelado hoje no brandbook da IOCUS e publicado em produção), uma **visualização interativa de altíssimo nível do Espaço Aniversários**: a planta real dos salões (lounges) de festa, as mesas, quantas pessoas cabem, as reservas existentes e as possíveis, com cliques que criam reservas em cada salão.
Pedido do Gabriel (dono), na frase dele: "um ambiente criativo de altíssimo nível no frontend da área de eventos [...] quero uma visualização de altíssimo nível com animações e etc, demonstrando as mesas, números de pessoas, possíveis reservas, tudo de acordo com as regras que já temos no sistema, com cliques que criam reservas em cada salão, mostram visualização de reservas já existentes, etc. ALTO NÍVEL."

**Onde vive:** esclarecimento do Gabriel, "essa visualização vai trabalhar para a seção de salões e mesas". A planta é a visualização principal das seções que já existem, **Salões** (`parties/halls`) e **Mesas** (`parties/tables`), e todas as funções atuais delas continuam.

## 2. Insumos reais (leia antes de tudo)
- `/home/sintetica/build/iocus-admin/eventos/insumos/planta-espaco-aniversarios.jpg`: planta baixa real. Faixa horizontal entre "CIRCULAÇÃO" (acima) e a fachada (direita, esquadria de vidro, portas de enrolar 695x300 e 480x300). Da esquerda: Apoio Buffet (25) e Câmara Fria (26); depois o **Espaço Aniversários (24)** dividido por **painéis de divisória removíveis** em **7 lounges** lado a lado. Cada lounge tem mesas com cadeiras (vista de cima) e um "Apoio buffet" (bancada) junto à parede de baixo; há pilares quadrados escuros na linha de cima. Forro acústico existente (climatização) projetado.
- `/home/sintetica/build/iocus-admin/eventos/insumos/print-whatsapp-pedido.png`: conversa da equipe. Bruno: "São 7 mesas com capacidade para até 12 pessoas"; "Elas podem se unir ou podem ser separadas"; "Colocar visual é a ideia para facilitar". Anderson: "Regra de reservas já estão configuradas no sistema"; "Se o cara comprar acima de 7 já usa 2 lounges".
- **As regras valem como estão no sistema**: `backend/src/modules/parties/` (`SPEC.md`, `capacity.rs`, `service.rs`, `dto.rs`, `handlers.rs`), migrations `supabase/migrations/*party*` (salões, buffers, horários de início, mesas `party_reservation_tables`, multi-salão `add_party_multi_hall`), `admin/src/api/parties.ts` e as telas existentes `admin/src/app/(dashboard)/parties/**` (halls, tables, agenda, schedule, reservations, pricing). A frase do print é contexto; se o código disser outra coisa, o código vale e você registra a diferença no seu MD de entrega (não invente regra nem "corrija" o backend).

## 3. Regras de trabalho
Leia `/home/sintetica/build/iocus-admin/briefs/_comum.md`: valem as seções 2 (fontes: brandbook, WebApp, site, Distilla), 3 (o que não pode quebrar), 4 (como trabalhar, verificação no fim), 6 (alto nível, elementos, **registro de reversão** `admin/docs/planta/REGISTRO_<seu-slug>.md`) e 7 (evitar). O contrato visual é `admin/docs/DESIGN_REMODELAGEM.md`; as peças do Ateliê da remodelagem estão em `admin/public/brand/` (`ELEMENTOS.md`).
- **Backend não muda.** Tudo sai das chamadas que já existem em `admin/src/api/parties.ts` (pode adicionar funções e hooks novos em `src/api` e `src/lib` só por adição, chamando endpoints que já existem no backend).
- Pasta da funcionalidade: `admin/src/components/parties/planta/` (componentes); só o chat de Tela mexe nas páginas de Salões e Mesas.
- Commits pequenos na sua branch, mensagem terminando com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; sem push, sem PR.
- Bancada local para testar com dado: `/home/sintetica/build/iocus-admin/bancada/LEIA.md`. Outro chat (o de check-up) pode estar usando a porta 3101: use **3102** para o seu `next start` (`npx next start -p 3102` depois do build), sem derrubar o dele; o Supabase e o backend da bancada são compartilhados: não pare nem resete.
- Execução sem parar e sem perguntar: decida pelo código e pelo contrato e registre a decisão.

## 4. Entrega
`admin/docs/planta/<seu-slug>.md`: o que fez, decisões, como usar, o que fica para o próximo chat. Commite.
