# features/clientes/comercial — Clientes → Comercial (carta de navegação comercial)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

A visualização principal da seção Clientes (`/clientes/comercial`, pedido do Gabriel em 2026-10-30): o funil do CRM
como uma rota interestelar, com o HUD de jogo das métricas, o canal comercial (rádio) e os atrasados. Só dado real.

## Arquivos
- `Comercial.tsx` — a página: HUD (carga no funil, porto, passagem pelos portais, tempo parado, contatos da semana, WhatsApp 7 dias, atrasados), a carta, o canal comercial e os atrasados; sons de negócio mudando de etapa ao vivo.
- `CartaComercial.tsx` — o SVG: portais (`portal-de-salto`, loop só com nave no trecho), porto (`sede-sintetica`) com a carteira em órbita (planeta próprio de cada empresa), cargueiros (`cargueiro`, marca gravada na placa) e, no interior do negócio (L2), módulos orbitais das partes (`PecaNoSvg` + `PECA_DA_PARTE`: `parte-proposta`, `parte-contrato`, `parte-contatos`, `parte-reunioes`, `parte-whatsapp`, `parte-atividades`, `parte-passo`); roda, arraste com folga, pinça, Esc; cartão da nave com "Conversar com o Vega" (voz) e o rádio com balão. Exporta `pecaDoPlanetaDaCarteira` e `PECA_DA_PARTE` (testadas).
- `CartaComercial.tsx` — o SVG: portais (`portal-de-salto`, loop só com nave no trecho), porto (`sede-sintetica`) com a carteira em órbita (planeta próprio de cada empresa), cargueiros (`cargueiro`, marca gravada na placa), interior (L2) e equipe (L3: `PECA_DO_MEMBRO` com `estacao-vega`, `edwin`, `worker` e `astronauta` em `PecaNoSvg`); roda, arraste com folga, pinça, Esc; cartão da nave com "Conversar com o Vega" (voz) e o rádio com balão. Exporta `pecaDoPlanetaDaCarteira` e `PECA_DO_MEMBRO` (testadas).
- `carta.ts` — puro: último contato, brilho, atraso, métricas (`metricasDoComercial`) e geometria (`montarCarta`), paisagem e retrato.
- `radio-comercial.ts` — puro: interações recentes (atividades + WhatsApp) e a transmissão no formato do rádio da galáxia (`lib/radio.ts`).
- `useComercial.ts` — dados: CRM, carteira, atividades de cada empresa da carta (em lotes de 4) e WhatsApp (404 = sem canal), ao vivo pelo evento `client`.
- `comercial.module.css` — estilo (tokens do contrato 09; rádio no verde-água da galáxia).

## Regras da carta
- Tamanho da nave = valor em 12 meses (mensal × 12), pela raiz até o maior da carta; sem ticket, a menor.
- Brilho = último contato (ligação, reunião, e-mail, nota, proposta ou WhatsApp); sem contato, o último movimento. 1 hoje → 0,35 com 30 dias.
- Alerta piscando = próximo passo vencido ou tarefa comercial vencida e aberta.
- Posição no trecho: quente mais perto do próximo portal; ganhos atracados no porto; perdidos à deriva, em cinza.
- Passagem pelo portal = quantos chegaram à etapa ÷ quantos chegaram à anterior (no fechamento, só os ganhos).

## Conexões
- Testes: `apps/painel/tests/unit/comercial.test.ts`. Peças: `public/painel/comercial/`, `assets-src/comercial/`.
- WhatsApp: `../whatsapp.ts`, `../ImportarWhatsApp.tsx`; contrato `docs/integracoes/painel-whatsapp.md` (sessão whatsapp-backend).
- Voz: `lib/foco-do-vega.ts` (`conversarPorVoz`), `components/vega/VegaFlutuante.tsx`, `lib/use-ditado.ts` (fim por silêncio).
