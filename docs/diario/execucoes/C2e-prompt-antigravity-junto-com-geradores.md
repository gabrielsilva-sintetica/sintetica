# C2e — Prompt para o Antigravity: acabamento conjunto da seção Clientes (Gemini + GPT/Grok)

> Escrito pelo chat "Painel | Clientes: peças com GPT e Grok" (Claude Code) em 2026-10-28, a pedido do Gabriel: "veja também o que você pode terceirizar pro Antigravity te ajudar e monta um prompt para eu mandar, para vocês trabalharem juntos". O Gabriel cola o bloco abaixo no chat do Antigravity.

---

Você é o chat do Antigravity da seção Clientes do painel A2A da Sintetica (MD `docs/diario/execucoes/C2c-clientes-front-antigravity--MD_EXECUCAO.md`). Agora vamos trabalhar **juntos** com o Claude Code, que gerou no GPT e no Grok as peças da mesma seção (MD `docs/diario/execucoes/C2d-clientes-front-geradores--MD_EXECUCAO.md`).

**Base de trabalho:** a branch `feat/clientes-front-geradores` (commit `755d81f` ou mais novo) **já tem a sua branch C2c juntada** (merge feito e conferido: typecheck limpo, vitest 274/274). Faça `git fetch origin && git merge origin/feat/clientes-front-geradores` na sua branch `feat/clientes-front-antigravity` antes de começar e trabalhe por cima disso. Não refaça nada do que já existe.

**O que já existe e você deve usar (não recriar):**
- `apps/painel/features/clientes/pecas/Icones.tsx`: `IconeDaEtapa` (inbound, contacted, follow_up, proposal, closed) e `IconeDaTemperatura` (hot, warm, cold); SVG em `public/painel/clientes/icones/`, pegam a cor do texto (`currentColor`).
- `pecas/MarcaDoCliente.tsx`: selo do cliente (12 selos gerados no ChatGPT, escolhidos pelo slug) com as iniciais em HTML.
- `pecas/VazioDaSecao.tsx`: estados vazios com as artes do Grok (`empty-clients`, `empty-pipeline`, `empty-activities`, `empty-research`) e o `empty-tasks` do A6.

**Tarefas (todas aplicadas na tela; nada criado sem uso; nenhuma regra de segurança):**
1. **Um só conjunto de ícones nos seus gráficos.** `graficos/FunilEsteira.tsx` usa `Filter` e `TrendingDown` do lucide e `graficos/DistribuicaoTemperatura.tsx` usa `Flame`. Troque por `IconeDaEtapa` em cada degrau do funil (com a cor da etapa, `ETAPAS[i].cor`) e por `IconeDaTemperatura` em cada segmento e na legenda do medidor. O título de cada gráfico pode manter um ícone do lucide só se não houver equivalente nas peças.
2. **Marca nos seus gráficos.** Onde um gráfico lista empresa (ex.: tooltip ou legenda com cliente), use `MarcaDoCliente` com `tamanho={20}`.
3. **Herói do Cliente.** A sua `HeroiTextura` e a `MarcaDoCliente` (76 px, ao lado do nome) dividem o herói. Confira no 1440×900 e no 375×812 se a luz da textura não apaga o anel do selo; se apagar, ajuste só a textura ou a máscara dela (o selo e o `pecas.module.css` são do Claude Code).
4. **Animação (sua faixa: Gemini/Veo):** gere um loop curto do vazio da esteira, partindo da imagem `apps/painel/public/painel/clientes/vazios/empty-pipeline-480.webp` (original em `C:\dev\_painel_assets_originais\clientes\grok\tratados\empty-pipeline.png`): o cartão roxo desce devagar até a primeira coluna e volta, loop sem emenda de 4 s, fundo preto puro, sem texto, sem áudio. Derivados WebM e MP4 ≤ 1 MB com o pôster igual à imagem atual. Aplique **só** no `VazioDaSecao` quando `arte="empty-pipeline"` e `compacto` for falso (esteira inteira vazia), com `mix-blend-mode: screen`, pausando fora da tela e mostrando só o pôster com `prefers-reduced-motion`. Descritor em `assets-src/clientes/empty-pipeline-loop.json` e registro em `componentes` (`painel-clientes-empty-pipeline-loop`). Se o loop não ficar no nível da ilustração parada, não aplique e registre por quê.
5. **Pedido no método Prompt-Lens** (exigência do Gabriel): parágrafo de direção na ordem dos blocos (o que é a peça e a proporção, o assunto, composição, objetos, luz pelo comportamento, tratamento com hex, registro), depois um JSON Lock só com as chaves necessárias e uma linha de `Avoid:` específica, com até 5 tags. Sem adjetivo de qualidade solto ("premium", "cinematic"). Fonte: `C:\dev\VELUNA\agents\prompt-lens\TREINO_PL4.0\PL_4.0_Applications\00_bases\` (`Gen_Method_4.0.md` §1–§3, `Anatomia_de_prompt.md`, `Negativo.md`).

**Onde não mexer:** `api.ts`, `hooks.ts`, `types.ts`, `packages/ui`, `features/clientes/pecas/**` (só usar), `Selos.tsx`.

**Feito quando:** os itens 1 a 4 estão aplicados e conferidos no navegador em 1440×900 e 375×812; `npm run typecheck` e `npx vitest run` limpos em `apps/painel`; commit e push na `feat/clientes-front-antigravity`; o MD C2c atualizado; memória em `docs/memorias/`. Avise o chat "Painel | Clientes e CRM" para juntar (ele já espera a `feat/clientes-front-geradores`; a sua branch nova entra por cima dela sem conflito se você partir do merge acima).
