---
name: galaxia-pagina-inicial
description: A galáxia da frota é a página inicial (/) com velocidade; Comando em /comando; VMs e Workers com o Antigravity; tudo na narrativa e só dado real
metadata:
  node_type: memory
  type: project
  originSessionId: 0665d357-766f-43b5-9786-e927d41855cf
  modified: 2026-10-30T02:13:54.195Z
---

Desde 2026-10-30 a página inicial do painel é a Galáxia (`/`): frota ao vivo, chips do "agora" e o placar de velocidade (`GET metrics/speed`, calculado no banco; o Grok registra e lê os mesmos tempos). Centro de comando em `/comando`; Agentes só "Por projeto" e "Cartões". Colab vira a página de VMs (Colab, Cursor Cloud, Origin) e nasce a de Workers (chats em guias de navegador dos agentes) — prompt D1e do Antigravity.

Som: trilhas geradas no Gemini (Lyria RealTime, grátis, sem faturamento) revezando na plataforma, tema próprio na galáxia, efeitos e ambiente da galáxia ligados ao que está trabalhando de verdade (`lib/trilha.ts`, `lib/ambiente-da-galaxia.ts`). Pediu nunca usar crédito nem cartão na API.

Narrativa que o Gabriel quer, sempre com dado real: bot de tarefa é estação com os agentes dele orbitando nela; worker (agente de navegador) é drone com carga voando quando entrega; naves só com tráfego e no sentido dos dados; linhas de comando dos centrais.

Rádio da galáxia: de perto cada corpo fala e cada nave conta a conversa da rota, falas curtas e humanas (o Grok escreve no banco), voz na língua do texto; só o elemento sob o mouse para. O Vega vem da logo da Sintetica mas não é ela: o `VegaMarca` abre como monograma e vira a máscara com o corte; monograma só ao lado do nome SINTETICA. As peças da galáxia do Vega (estações, nave, carga, planetas) levam a máscara e o corte desde 2026-10-30; peça nova do Vega nunca leva o monograma.

Todo planeta leva a logo real da empresa (origem de cada uma em `public/painel/projetos/README.md`); o projeto aprendizado-frontend é o Distilla. Deploy da API no Fly só a partir da main atualizada (um deploy de cópia antiga já derrubou o rádio).

Desde 2026-10-30: planetas só de clientes (com a logo da empresa como parte do planeta); projetos da Sintetica são estações; o Painel A2A é a sede da Sintetica no canto, com módulos Supabase/Fly/Vercel/GitHub/Drive e os agentes do painel. Sessões de trabalho entram no banco por `scripts/frota/registrar_sessoes.py`. Trilhas nunca repetem em 4 h (lote no Supabase Storage).

**Why:** "Quero que seja tudo real o que aparece" — útil, funcional e dentro da narrativa.
**How to apply:** nada decorativo sem dado por trás; ao juntar trabalho do Antigravity, procurar dado inventado. Retomar por `docs/memorias/2026-10-30--claude-code--galaxia-pagina-inicial.md`. Ver [[geradores-em-tres-faixas]], [[frota-do-grok]].
