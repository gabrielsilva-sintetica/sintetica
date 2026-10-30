# C3 — Comercial: carta de navegação, WhatsApp e voz (MD de Execução)

> **Branch:** `claude/comercial-visualizacao-71c445` (worktree `C:\dev\Sintetica\.claude\worktrees\comercial-visualizacao-71c445`), publicada por push na `main`
> **Responsável:** Claude Code (sessão "comercial-visualizacao", aberta pela "Painel | Clientes e CRM")
> **Data:** 2026-10-30
> **Pedido do Gabriel (resumo):** em cada seção principal uma visualização criativa no nível da galáxia, começando pelo **Comercial / CRM / Clientes** (videogame, viagem interestelar, rádios, agentes); **importar conversas de WhatsApp** para cada projeto ou cliente; **conversa natural por voz** com o agente sobre as interações e o comercial. Só dado real, identidade em tudo, nada de select nativo, pronto só publicado e conferido em 1440, 768 e 375 com toque.

## RETOMADA (leia isto primeiro)
- **Feito e publicado:** `/clientes/comercial` (Comercial, primeira tela da seção Clientes e início do perfil comercial), a importação de WhatsApp na página do cliente e no modal do projeto, e "Conversar com o Vega" por voz (cliente, nave da carta, atrasados).
- **WhatsApp:** o front segue o contrato proposto à sessão `whatsapp-backend` (abaixo). Até as rotas entrarem, o HUD diz "sem canal", a lista diz que a ligação não está no ar e a importação avisa sem enviar nada (404 tratado).
- **Próximo ato:** quando o backend publicar `docs/integracoes/painel-whatsapp.md`, conferir as rotas contra a seção "Contrato combinado" e ajustar os mapeadores de `features/clientes/whatsapp.ts` se mudou algo; depois, as visualizações das outras seções (Trabalho, Operação) no mesmo método.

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

## Contrato combinado (proposto à sessão whatsapp-backend em 2026-10-30)
Sob `/v1/painel` (o BFF chama `/api/...`). O front manda texto em JSON (o zip abre no navegador; partes ≤ 3 MB em quebra de linha).
1. `POST whatsapp/imports` `{target_kind:'client'|'project', target_slug, file_name, text, part_index, part_total, import_id}` → `{import}`
2. `GET whatsapp/imports?target_kind=&target_slug=` → `{imports:[import]}`
3. `GET whatsapp/imports/{id}` → `{import}`; `import = {id, status:'receiving'|'processing'|'done'|'failed', target_kind, target_slug, file_name, parts_received, part_total, messages, participants:[{name, messages}], first_at, last_at, error, created_at}`
4. `GET whatsapp/messages?target_kind=&target_slug=&limit=` → `{messages:[{id, at, author, text, target_kind, target_slug, client_slug, source:'import'|'live', from_partner}]}`
5. `GET whatsapp/metrics?days=7` → `{totals:{messages, conversations, imports, last_message_at}, by_client:[{client_slug, messages, last_message_at, last_author}]}`

## Testes
- `tests/unit/comercial.test.ts` (18): contato, brilho, atraso, métricas, geometria nos dois formatos, rádio, zip guardado e comprimido, partes, mapeadores, mensagem por voz. Suíte inteira 433/433, `tsc` limpo, `npm run build` ok.

## Estado no ar
(atualizado ao conferir)
