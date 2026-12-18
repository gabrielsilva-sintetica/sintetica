# Chat "IOCUS Planta · Motor visual da planta" (onda 1)
Leia antes `/home/sintetica/build/iocus-admin/eventos/briefs/_comum.md` e siga tudo.

## 1. Papel
Você constrói o **motor visual** da planta: o componente que desenha o Espaço Aniversários fiel à planta real, vivo e animado. Ele não busca dado: recebe tudo por props tipadas.

## 2. Saída
`admin/src/components/parties/planta/motor/`: `PlantaSalao.tsx` (raiz), `geometria.ts` (a planta em coordenadas: paredes, circulação, fachada, pilares, divisórias, 7 lounges, mesas e cadeiras, apoio buffet, câmara fria e apoio buffet de serviço, escala em cm tirada da planta), `tipos.ts` (contrato de props), peças (`Lounge.tsx`, `Mesa.tsx`, `Divisoria.tsx`, `Legenda.tsx`...), testes de unidade da geometria e das transições de estado, e uma página de demonstração com dado fictício (`admin/src/app/(dashboard)/parties/planta/demo/page.tsx`) para conferir.

## 3. O que o motor mostra (props)
- Cada lounge: id do salão do sistema (o mapa lounge↔salão vem do chat de Dados; aqui é prop), nome, capacidade, estado (livre, reservado, em uso agora, bloqueado por buffer, selecionado, sugerido), reserva atual (aniversariante/cliente, horário, nº de convidados), ocupação (convidados/capacidade).
- **Junção de lounges**: quando uma reserva usa 2+ lounges vizinhos, as divisórias entre eles se recolhem com animação (painel deslizando/dobrando) e as mesas aparecem como um só ambiente; ao separar, voltam.
- Mesas e cadeiras: cadeiras ocupadas acendem conforme o nº de convidados; capacidade visível no foco.
- Interação: hover/foco destaca o lounge e mostra um cartão (sem rótulo fixo poluindo a planta); clique seleciona; seleção de lounges vizinhos (arrastar ou shift) para propor junção; arrastar uma reserva para outro lounge emite evento de troca; teclado (setas entre lounges, Enter seleciona) e leitor de tela (cada lounge é um botão com aria-label completo).
- Câmera: encaixa na largura; zoom e pan suaves (roda, pinça, botões); em 375 a planta rola na horizontal dentro do próprio quadro com encaixe por lounge (a página não rola de lado).
- Tema claro e escuro do contrato; `prefers-reduced-motion` troca animação por mudança direta de estado.

- **Toda informação de Salões e Mesas cabe no motor**: leia `admin/src/app/(dashboard)/parties/halls/page.tsx` e `parties/tables/page.tsx` (e os componentes deles) e garanta que o contrato de props tem lugar para cada campo que essas telas mostram (pedido do Gabriel: "Todas as informações que já tem em cada um, eu quero nessa visualização criativa"), com camadas ligáveis (ex.: capacidade, ocupação, buffers, preço, mesas por reserva) e "slots" para os componentes da tela encaixarem cartões e sobreposições.

## 4. Nível
Vista de cima com profundidade (sombras suaves, piso com textura sutil, luz), cores e formas da marca, entrada escalonada dos lounges, pulsar suave em "em uso agora", transições de estado com mola. Referência de qualidade: mapas de assento de ponta (Ticketmaster, Resy) e o mapa do Spider da Sintetica. SVG + CSS (sem biblioteca pesada nova); 60 fps em notebook comum.

## 5. Fronteira
Só `admin/src/components/parties/planta/motor/**`, a página de demo e testes. Não toque `ui/`, `layout/`, `globals.css`, `src/api`. Peças gráficas ricas vêm do chat Ateliê (`admin/public/brand/planta/`); até lá use formas simples, trocáveis por prop/arquivo.

Slug: `motor`.
