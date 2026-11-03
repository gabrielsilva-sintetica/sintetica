# contexto-do-projeto.md — FENSOR

```
Projeto:        fensor
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         painel.projects (summary), contexto/06_respostas_do_gabriel_2026-10-27.md, docs/memorias/2026-10-28--claude-code--drive-clientes.md, docs/comercial/inventario-propostas-e-contratos.md. Não há repositório nem MD de execução da FENSOR no Git.
```

## 1. O que é o projeto
Serviço de **geração de criativos e gestão de tráfego pago** para a FENSOR. Sem repositório de código: o trabalho vive no Drive (onboarding, estratégia de marketing, pasta de anúncios) e nas ferramentas de mídia e de anúncios.

## 2. O que resolve
Dá ao cliente um fluxo contínuo de criativos de anúncio e a gestão da mídia paga, com a produção apoiada por IA (o método da Veluna e do Prompt-Lens) para ganhar volume e consistência.

## 3. Como fazemos
- Criativos pelo **Prompt-Lens** (traduz ideia e referência em prompt executável) e pela frota de geradores (GPT/Oficina GPT para a peça de altíssimo nível, Grok em volume, Gemini no upscaling): ver `processo/11_*` §5 e `contexto/projetos/veluna/`.
- Tráfego pago: gestão da conta de anúncios pelo Gabriel; ferramentas e acessos **a confirmar** (existência só no cofre do painel).
- Estratégia de marketing e onboarding: documentos do cliente no Drive.

## 4. Em que ponto está
- **Data da foto:** 2026-10-28 (organização do Drive) e 2026-10-09 (última ata registrada).
- **Feito:** cliente ativo; pasta e índice no Drive; Test-Run 3 `ugc2` do Prompt-Lens atribuído à FENSOR.
- **Em andamento / próximo ato / bloqueios:** **a confirmar** com o Gabriel. Nada foi inventado aqui.

## 5. Decisões
| Data | Decisão | Quem | Porquê | Onde |
|---|---|---|---|---|
| 2026-10-27 | FENSOR é cliente ativo do Gabriel, serviço de criativos e gestão de tráfego | Gabriel | segunda rodada de respostas | `contexto/06_respostas_do_gabriel_2026-10-27.md` |

## 6. Ponteiros exatos
| Para quê | Onde | Quem lê |
|---|---|---|
| Onboarding e estratégia do cliente | Drive `13vkoPkXzd4fJoW1U5YkmHUDcvMWqqXs6` (e `14DxfW_oskUkWABOkGkRL8GhINXD4ai2U`) | Worker de documentos (`texto` ou `indice`) |
| Anúncios (criativos publicados) | Drive, pasta de anúncios dentro da raiz antiga | Workers de imagem/leitura |
| Método de criativos | `contexto/projetos/veluna-prompt-lens.md` | Gerente |
| Geração de peças | `agentes/camadas-piloto/skills/metodo-dos-workers/SKILL.md`, `agentes/distilla/toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md` | Atlas, Workers |

## 7. Armadilhas
- Não há texto no repositório sobre o negócio da FENSOR: qualquer afirmação sobre ele precisa de fonte no Drive.
- O Doc de credenciais do Drive fica fora de qualquer resumo.

## 8. A confirmar
- [ ] Tudo da seção 4 (feito, em andamento, próximo ato) — Gabriel.
- [ ] Ferramentas de anúncio em uso e quem é o contato — Gabriel.
