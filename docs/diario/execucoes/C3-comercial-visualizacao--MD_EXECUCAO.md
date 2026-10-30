# C3 — Comercial: carta de navegação, WhatsApp e voz (MD de Execução)

> **Branch:** `claude/comercial-visualizacao-71c445` (worktree `C:\dev\Sintetica\.claude\worktrees\comercial-visualizacao-71c445`), publicada por push na `main`
> **Responsável:** Claude Code (sessão "comercial-visualizacao", aberta pela "Painel | Clientes e CRM")
> **Data:** 2026-10-30
> **Pedido do Gabriel (resumo):** em cada seção principal uma visualização criativa no nível da galáxia, começando pelo **Comercial / CRM / Clientes** (videogame, viagem interestelar, rádios, agentes); **importar conversas de WhatsApp** para cada projeto ou cliente; **conversa natural por voz** com o agente sobre as interações e o comercial. Só dado real, identidade em tudo, nada de select nativo, pronto só publicado e conferido em 1440, 768 e 375 com toque.

## RETOMADA (leia isto primeiro)
- **Feito e publicado:** `/clientes/comercial` (Comercial, primeira tela da seção Clientes e início do perfil comercial), a importação de WhatsApp na página do cliente e no modal do projeto, e "Conversar com o Vega" por voz (cliente, nave da carta, atrasados).
- **WhatsApp:** o front segue o contrato publicado pelo backend (`docs/integracoes/painel-whatsapp.md`, seção abaixo). Se a rota não responder, o HUD diz "sem canal" e a importação avisa sem gravar nada (404 tratado).
- **Próximo ato:** as visualizações das outras seções (Trabalho, Operação) no mesmo método; quando houver conversa importada de verdade, conferir o brilho, o rádio e o alerta de espera com ela.

## Lista Ler / Touch / Do not touch
- Ler: `features/clientes/*`, `lib/foco-do-vega.ts`, `lib/radio.ts`, `components/pecas/*`, `docs/integracoes/pecas-visuais.md`.
- Touch: `features/clientes/comercial/`, `features/clientes/whatsapp.ts`, `ImportarWhatsApp.tsx`, `ClienteDetalhe.tsx`, `features/projetos/ProjectDetailModal.tsx`, `packages/ui` (nav e ícone), `components/vega/VegaFlutuante.tsx`, `lib/use-ditado.ts`, `lib/foco-do-vega.ts`, `components/pecas/catalogo.ts`, `public/painel/comercial/`, `assets-src/comercial/`.
- Do not touch: `features/agentes/frota/` e `lib/trilha.ts` (outra sessão), backend do WhatsApp (sessão `whatsapp-backend`).

## Tópicos
1. **Peças (método das peças)** — feito. GPT com a folha só da máscara desenhada no canvas: `portal-de-salto` (anel com a máscara acesa no topo e o corte num segmento) e `cargueiro` (contêineres lilás/violeta/gelo, fendas da máscara na cabine, corte no casco, placa lisa para a marca do cliente). `fonte_quadrada.py --pasta comercial`, fontes publicadas (commit `29d57ad`), loops no Grok Imagine 720p com a fonte como primeiro e último quadro (variações `db2673b6` e `995fbae0`), `alfa.sh` com a máscara do corpo. Descritores em `assets-src/comercial/`.
   - Falha conhecida do Grok: com a primeira tentativa (o último quadro posto por script antes do texto) o botão de enviar ficou desligado; recarregar, anexar a fonte, escrever com `execCommand('insertText')` e só então pôr o último quadro pelo botão "Adicionar último quadro" funcionou.
2. **Carta de navegação comercial** — feito. Portais = etapas (loop só com nave no trecho), porto = sede da Sintetica com a carteira em órbita (planeta próprio de cada empresa), cargueiro = negócio (tamanho pelo valor de 12 meses, brilho pelo último contato, alerta piscando com passo ou tarefa vencidos, quente mais perto do próximo portal, ganhos atracados, perdidos em cinza). Roda, arraste com folga, pinça, Esc; peças paradas no toque; animações paradas fora da tela.
3. **HUD e métricas** — feito, com dado real: carga no funil, porto (ganhos, vitória), passagem pelos portais, tempo parado por etapa, contatos da semana (ligação, reunião, e-mail, nota, proposta), WhatsApp 7 dias, follow-ups atrasados. Canal comercial (rádio das últimas interações, na voz e no rádio da galáxia) e lista dos atrasados com "Falar com o Vega".
4. **Importar WhatsApp** — feito no front: diálogo com destino (Seletor: cliente ou projeto), arquivo `.txt`/`.zip` (zip aberto no navegador, sem dependência), envio em partes de até 3 MB, progresso, resultado (mensagens, participantes, período); lista de conversas na página do cliente e no modal do projeto.
5. **Conversa por voz com o Vega** — feito: `conversarPorVoz` (foco preso ao cliente ou negócio); o Vega fala a resposta, o microfone reabre quando ele termina e fecha sozinho no silêncio (`useDitado({ fimPorSilencioMs })`); "Encerrar voz" ou silêncio sem fala volta ao normal; a mensagem pede resposta curta e falada.
6. **Correção vista no caminho:** o rótulo "04 / Carteira" e "05 / CRM" da página do cliente era fixo e ficaria errado com a tela nova; agora sai de `rotuloDaTela`.

## Contrato do WhatsApp (o que o front usa)
O backend da sessão whatsapp-backend entrou na main antes deste front (`docs/integracoes/painel-whatsapp.md`), com outro desenho do que eu tinha proposto; o front segue o dele:
- `POST whatsapp/import` `{client|project, filename, text, media_files, title, timezone, summarize}` → resultado síncrono (mensagens lidas, novas, repetidas; participantes com `from_us`; período; resumo; avisos). Conversa acima de 3 MB vai em partes com o mesmo `title` (o backend junta na mesma conversa; só a última pede o resumo).
- `GET whatsapp/chats?client=|project=` → lista na página do cliente e no modal do projeto.
- `PATCH whatsapp/chats/{id}` `{our_authors}` → "Salvar quem somos nós" no resultado da importação.
- `GET whatsapp/metrics` → HUD (mensagens na semana corrente, conversas, esperando resposta, nosso tempo de resposta), brilho das naves (`last_interaction_at`), rádio (`last_message`) e alerta "esperando a nossa resposta" há mais de 1 dia.
- SSE `whatsapp` → a carta busca de novo.

## Testes
- `tests/unit/comercial.test.ts` (19): contato, brilho, atraso, métricas, geometria nos dois formatos, rádio, zip guardado e comprimido, partes, mapeadores, mensagem por voz. Suíte inteira 436/436, `tsc` limpo, `npm run build` ok.

## Estado no ar (conferido em 2026-10-30, ~04h30 Brasília, login do Gabriel no navegador do app)
- Commits na main: `29d57ad` (fontes), `5432a16`, `0a7fcd0`, `43510d6`, `37dbbf4`, `cbce2a2`, `493b171`, `c544383` + o fechamento.
- **1440:** HUD numa linha com dado real (carga R$ 42.000 em 12 meses, porto R$ 24.000, passagem 88/57/50/50%, 3 contatos na semana, WhatsApp "0 conversas"), carta na largura toda com 4 portais em loop (só os que têm nave) e a sede, 8 naves, carteira em órbita; clique na FENSOR abriu o cartão e o rádio falou a tarefa real do Vega.
- **Voz:** "Conversar com o Vega" abriu o Vega em "Por voz" preso ao negócio; o Vega respondeu curto e falado (já usando as ferramentas do WhatsApp do backend) e, ao terminar de falar, o microfone reabriu sozinho. O painel do app bloqueia microfone, então a fala do Gabriel só se testa no navegador dele.
- **768 e 375 (retrato):** rota descendo com rótulos do lado oposto, letras legíveis, sem rolagem lateral, sem vídeo no toque; pinça (1× → 3,4× no meio dos dedos), arraste de um dedo e toque curto (5 px) abrindo o cartão e o rádio.
- **WhatsApp:** página do cliente com "Conversar com o Vega", "Importar WhatsApp" e a lista; modal do projeto com a lista e o botão; diálogo lê o arquivo e mostra as linhas; `POST whatsapp/import` testado no ar com conversa mínima de teste (resposta igual ao mapeador) e apagada em seguida (0 conversas restantes).
