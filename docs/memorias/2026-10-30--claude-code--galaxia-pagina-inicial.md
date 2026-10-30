# Galáxia como página inicial, narrativa real, velocidade e workers — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** sintetica / `feat/frota-galaxia` (publicada na `main`; última conferida `cc65ced`)

## 1. Estado em uma tela
- `/` é a Galáxia (`app/(painel)/page.tsx`): a frota ao vivo, chips do "agora" contados da frota real e o placar de velocidade (`features/inicio/`, `GET metrics/speed`, já no ar com dados reais). Centro de comando em `/comando`; Agentes só com "Por projeto" e "Cartões". Menu, atalhos (`g i` galáxia, `g c` comando) e barra do celular atualizados.
- Narrativa da galáxia (`features/agentes/frota/galaxia.ts`): bot de tarefa = estação com os agentes dele orbitando nela (a estação orbita o planeta); agente de navegador = worker (drone) e a carga voa até quem o comanda quando ele entregou (mensagem de volta nos últimos 30 min); naves só onde há tráfego e no sentido dos dados (pedido indo, resultado voltando); linha de comando do bot central até o planeta dos bots dele; planetas com agentes espalhados e vazios no cinturão de fora; retrato no celular e no tablet em pé.
- Interação: arraste em unidades do desenho, roda com zoom no cursor sem rolar a página (ouvinte não passivo), pinça proporcional, Esc, toque mostra antes de abrir (cartão com "Conversar pelo Vega").
- Peças novas: 6 planetas do GPT com a marca (sem o contorno branco antigo), worker e carga; loops no Grok (720p, casco sólido). Descritores em `assets-src/galaxia/`.
- Em paralelo: sessão de backend (testes da frota) fazendo o Grok absorver os tempos e o contrato de VMs e Workers (`docs/integracoes/painel-vms-e-workers.md`); Antigravity com o prompt D1e (páginas `/vms` e `/workers`).

## 2. Decisões e o porquê
- Galáxia antes do Centro de comando (Gabriel, 2026-10-30): a visão da frota é a entrada; tudo que aparece é dado real.
- Nave sem tráfego não voa: rota apagada é mais honesta que nave decorativa.
- Tarefa importada já concluída (created = completed) distorce o lead time: pedido à sessão de backend para separar.

## 3. O que aprendi
- O service worker do PWA segura o build antigo: `registration.update()` e recarregar antes de conferir no ar.
- A primeira captura de tela depois de recarregar pode sair vazia (animação de entrada): tirar outra.
- O teste `bff-proxy` (streaming) pode falhar por tempo com a suíte cheia e o navegador carregado; passa sozinho.
- ChatGPT: botão de enviar é `aria-label="Enviar"`; um chat pode travar em "Pensando": refazer em chat novo.

## 4. Como continuar
1. Quando a sessão de backend avisar: juntar a branch dela de novo (métricas, Grok, contrato) e conferir o placar.
2. Quando o Antigravity terminar a D1e: juntar `feat/vms-e-workers`, conferir `/vms` e `/workers` em 1440, 768 e 375, e procurar dado inventado.

## 5. Pendências e riscos
- Nada aberto no que está publicado.

## 6. Ligações
`docs/integracoes/pecas-visuais.md`, `docs/diario/execucoes/D1e-prompt-antigravity-vms-e-workers.md`, `[[2026-10-29--claude-code--galaxia-pecas-e-loops]]`, `[[2026-10-30--claude-code--testes-da-frota]]`.
