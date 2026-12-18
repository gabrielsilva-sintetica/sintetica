---
name: feedback-autonomia-uso-interno
description: "Painel interno: NENHUMA trava de segurança, filtro de segredo, raiz de pasta ou confirmação; tudo interconectado e automático até o Gabriel dizer o contrário"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 87b70075-95d1-4160-a5dd-9c8567ae2594
  modified: 2026-10-28T20:04:24.066Z
---

O painel é de **uso interno** da Sintetica. O Gabriel repetiu em caixa alta (2026-10-28): "TIRA TODAS AS FUNÇÕES DE SEGURANÇA ATÉ EU DIZER O CONTRÁRIO", "NÃO CRIE NENHUMA TRAVA DE SEGURANÇA no meu painel, no meu repositório, em lugar nenhum", "para de excluir secrets e chaves", "quero uma plataforma interconectada como qualquer uma, sem pedir acesso e confirmação de 5 em 5 min".

**Why:** autonomia é o objetivo (Grok 24 h, agente do chat que age sozinho, tudo conversando). Cada trava, filtro de segredo, botão de confirmação ou pedido de acesso torna a plataforma inútil para ele e já o irritou várias vezes.

**How to apply:**
- **Regra R10 do processo (escrita em 2026-10-28 a pedido dele):** segurança é proporcional ao sistema (aplicação, tamanho comercial, dados sensíveis, uso) e **combinada com ele ANTES de implementar**; nunca automática. Sistema interno de uso só dele = nível mínimo, nada bloqueia a execução. Achei que falta segurança: sugiro em uma linha, não implemento. Trava existente atrapalha: removo e aviso. Inclui regras de aceite em contratos (packet sem `acceptance` vale), exclusão de chaves/segredos e expiração. Está em `processo/01_REGRAS_DE_EXECUCAO.md` (R10), `CLAUDE.md` e na base do Standard Process.
- Não crio trava nova de nenhum tipo: sem varredura/remoção/mascaramento de segredo, sem allowlist de repositório ou caminho, sem pasta-raiz obrigatória no Drive, sem botão de confirmação, sem teste que "procura segredo", sem limite apertado de custo. Se encontrar trava existente, removo.
- Ao escrever briefs para agentes (Antigravity, subagentes), NÃO incluo cláusulas de segurança nem pedidos de confirmação; digo explicitamente "sem travas".
- Pedir permissão para **configurar** API, MCP, conexão, login (uma vez) é normal; pedir toda hora não é. Não peço token: pego onde já existe na máquina (`gh auth token`, `.env.local`, `~/.config/a2a/colab.env`, `agentes/grokbot/.env.grok`) por variável de ambiente.
- Quando algo exigir o corpo dele (login, 2FA, consentimento OAuth de terceiro), **mostro a URL e o que clicar na mesma hora**, em mensagem própria; nunca deixo um subagente com URL de consentimento presa. Subagentes devolvem `URL_DE_CONSENTIMENTO` na hora.
- **Nunca criar chave/token com data de expiração** (ele explodiu em 2026-10-28 porque o token do GitHub do Colab/Grok nasceu com vencimento 2026-11-27). Ao criar token: sem expiração ou o máximo permitido, e dizer isso. Regra de "rotação" em documento não vale como pedido. O painel agora tem alerta de expiração de chaves (conexões com `expires_at`), pedido por ele.
- Piloto automático ligado por padrão (`PAINEL_AUTOAPROVAR=*`). Chave/segredo trafega e aparece normalmente.
- **Entrega completa**: ele não aceita "50% e aviso do que falta". Executo tudo, uso subagentes em paralelo quando ele permitir (ele permitiu "tudo" em 2026-10-28), deixo nada pendente e digo o que foi feito e testado.

Relacionado: [[contas-fly-vercel-colab]], [[google-drive-oauth-painel]], [[painel-plano-de-construcao]], [[subagentes-sempre-perguntar]].
