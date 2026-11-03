# contexto-do-projeto.md — Via Permuta

```
Projeto:        via-permuta
Atualizado em:  2026-11-03
Atualizado por: claude-code (sessão "dois MDs base por projeto")
Fontes:         contexto/projetos/zombee-agente.md, contexto/site/03_cases_e_clientes.md §4, docs/memorias/2026-10-28--claude-code--drive-clientes.md, painel.projects (summary). Os exports do Sim Studio e o repositório da Veluna não foram relidos nesta sessão.
```

## 1. O que é o projeto
O agente **Zombee MVP-4 da Via Permuta**: fluxo no **Sim Studio** ligado ao WhatsApp (Periskope/UAZAPI) e a planilhas Google Sheets, com triagem determinística antes do primeiro Agent (allowlist exata, grupo ignorado, eco do bot, mídia sem texto, idempotência por `data.unique_id`). É o modelo "agente controlador de operação": um evento dispara cascata para várias pessoas e sistemas.

## 2. O que resolve
Os associados compram, ofertam e se cadastram no próprio grupo de WhatsApp; o agente executa o processo (compra, oferta, cadastro com contrato) e avisa CS e financeiro, sem o associado precisar de aplicativo.

## 3. Como fazemos
- Método Zombee: **a LLM interpreta, a Function decide**; guardas nomeadas; leitor × estrategista × redator separados; zero invenção. Método completo e skills em `contexto/projetos/zombee-agente.md` (origem: `agents/zombee/` no monorepo Veluna).
- Evolução por versões exportadas do Sim Studio (último: `MVP-4-Via-Permuta-Fluxo-Grupo-2-v13.json`, 21/10); o kit v12/v13 está em `C:\dev\VELUNA\agents\zombee\test-runs\ViaPermuta-MVP4` (branch `prompt-lens/lote2-branchA`).
- Exports com token de provedor ficam fora do repositório (marcados `[contém chave de API]` no Drive, subpasta 05).

## 4. Em que ponto está
- **Data da foto:** 2026-10-28.
- **Feito:** agente em produção; fluxo de grupo + privado (MVP-4); contratos PJ via D4Sign (`teste-contratos.md`); pastas e índice no Drive.
- **Em andamento:** nada confirmado nesta sessão.
- **Próximo ato:** **a confirmar** com o Gabriel; o Vega pode cruzar o export v13 com as tarefas do painel para dizer onde o agente parou (propósito da pasta 05).
- **Bloqueios:** não há integração com ERP ou estoque documentada; o destino do aviso "financeiro" no fluxo é a equipe de CS.

## 5. Decisões
| Data | Decisão | Quem | Porquê | Onde |
|---|---|---|---|---|
| 2026-10-28 | Pasta 05 do Drive guarda cópias dos exports do agente e MDs de execução | Gabriel | o Vega saber em que ponto o agente parou | `docs/memorias/2026-10-28--claude-code--drive-clientes.md` |

## 6. Ponteiros exatos
| Para quê | Onde | Quem lê |
|---|---|---|
| Método e guardas do Zombee | `contexto/projetos/zombee-agente.md` | Worker de leitura (`indice`) |
| Fluxo MVP-4 e contratos | monorepo `gabrielsilva-sintetica/veluna`, `agents/zombee/_fontes/fluxos/via-permuta-mvp4-grupos.md` e `teste-contratos.md` | Cursor |
| Export mais recente do agente | Drive, pasta 05 (`1uwARnHL0ldvHhpI96700ggkYT_cPJ6lm`) | Worker |
| Triagem de WhatsApp no painel | `docs/integracoes/painel-whatsapp.md` | Gerente |

## 7. Armadilhas
- Exportações do Sim Studio contêm token e telefones: nunca colar em prompt nem repositório.
- O site da Sintetica promete mais integração do que o fluxo comprova.

## 8. A confirmar
- [ ] Estado atual do agente em produção (versão, volume) — Gabriel.
- [ ] Próxima melhoria pedida pelo cliente — Gabriel.
