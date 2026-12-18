---
name: cache-e-memoria-dos-agentes
description: "Regra do Gabriel: a cada versão do painel, melhorar o cache e a memória do Vega e do Distilla (npm run cache:atualizar e memoria:indexar); economia de tokens sem perder função"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 7eac4557-f078-4fe1-ba81-2fde79c7863f
  modified: 2026-10-30T20:22:07.890Z
---

O Gabriel quer o Vega e o Distilla o mais baratos e rápidos possível, **sem nunca perder função** (o Distilla precisa continuar usando o repositório de componentes dele inteiro). Feito em 2026-10-30:
- BASE em camadas de cache (Vega 3, Distilla 2), índices e CARTILHA dentro dela, renovador do cache;
- memória por projeto com embeddings (`painel.memoria`, ferramentas `lembrar`, `memorizar`, `ver_indice_da_memoria`, `ler_por_delegacao`);
- leitura pesada delegada ao Haiku ou à frota.

**Why:** "a cada versão que vamos atualizando até o painel ficar estável, vai melhorando o cache ao máximo"; tokens de entrada são o custo maior.
**BASE congelada (30/10/2026, correção urgente):**
- **Problema:** o deploy remontava a BASE dos MDs atuais, e toda conversa nova regravava ~190 mil tokens (US$ 1,50); isso foi 65% do gasto do dia.
- **Agora:** `services/agente/base/BASE.txt` e `DISTILLA_BASE.txt` são versionados; o `infra/Dockerfile` usa `base:build -- --manter-congelada`. O renovador guarda o estado em `/work/cache-do-vega.json` e retoma depois do deploy, sem saída (`max_tokens: 0`), com janela de 6 h. Anexos vão sem citações, porque citações invalidam o cache do system.
- **Medido:** a 2ª conversa nova leu 201 mil do cache por US$ 0,04.
- **Testado:** o esforço não entra na chave do prefixo.
- **Regra:** só rode `cache:atualizar` de propósito (docs do Vega mudaram de verdade) e faça **commit** dos arquivos de `services/agente/base`; cada atualização custa uma regravação.

**How to apply:** ao fechar cada execução no painel em que os docs do Vega mudaram de verdade, rode em `services/agente` o `npm run cache:atualizar` (índices e BASES) **e faça commit de `services/agente/base`**, e o `npm run memoria:indexar` (memória incremental; os embeddings vêm do Gemini gratuito, com cota diária). O que se repetiu em buscas vai para a CARTILHA, o guia ou a memória. Confira em Console → Análise de cache. Nunca comprar crédito ([[feedback-nenhuma-compra-de-api]]). Limite do workspace Painel A2A no Console: removido a pedido dele (vale o da organização). Ver [[distilla-subagente-frontend]].
