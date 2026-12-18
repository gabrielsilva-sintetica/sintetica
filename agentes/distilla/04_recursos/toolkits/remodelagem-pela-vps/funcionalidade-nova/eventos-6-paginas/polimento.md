# Chat "IOCUS Admin · Polimento imersivo, animações e conexões entre páginas" (onda 3, porta 3123)

## 1. Contexto
Você é um chat do Claude Code na VPS da Sintetica. Na branch `feat/admin-eventos` (worktree `/home/sintetica/build/iocus-admin/eventos2/wt-integracao`) a seção Eventos do Admin da IOCUS Park foi reorganizada em 6 páginas e passou por um check-up (`admin/docs/eventos/CHECKUP2.md`). Pedido do Gabriel (dono), na frase dele: "Sinto ainda falta de animações, ideias mais imersivas, num polimento mais foda, faz mais um polimento tendo isso em vista, por favor e pensa todas as páginas que podem ser condensadas ou facilmente conectadas entre si com botões e conexões e etc, por favor! E testa sempre se mexeu em algo de rota de API ou integração ou qualquer coisa do tipo". O padrão que ele pede desde o começo: "ALTO NÍVEL DE FRONTEND, gerando todo elemento necessário" e "NENHUMA FUNÇÃO PODE PARAR DE FUNCIONAR".

## 2. Fontes
`/home/sintetica/build/iocus-admin/briefs/_comum.md` (seções 2, 3, 6 e 7: brandbook, regras de função, alto nível, registro de reversão), `admin/docs/DESIGN_REMODELAGEM.md`, `admin/public/brand/ELEMENTOS.md` e `admin/public/brand/planta/ELEMENTOS.md`, `admin/docs/eventos/README.md`, a Distilla em `/home/sintetica/build/sintetica/agentes/distilla/` (`DISTILLA.md`, polimento 5x; `CARTILHA.md`; `03_conhecimento/topicos/` de movimento e acessibilidade), o mapa do Admin inteiro: `admin/src/app/**/page.tsx` e a barra lateral em `admin/src/components/layout/`.

## 3. Tarefas
1. **Diagnóstico por captura.** Capturas de todas as rotas (1440 claro e escuro, 768, 375) com o roteiro da bancada (porta 3123). Faça a lista do que está abaixo do nível, e uma segunda lista, **de animação e imersão**: onde a tela está estática e podia ter vida com sentido (entrada escalonada, números que contam, gráficos que se desenham, estados que transicionam, cartões com profundidade e luz ao toque, parallax leve nos fundos da marca, microinterações de sucesso, skeletons fiéis, transições entre páginas e entre abas, a planta reagindo ao tempo e à seleção, o CRM com cartões que se movem de coluna com mola, o check-in com resposta tátil e sonora opcional). Cada ideia entra na lista com onde, o que e o custo.
2. **Imersão com sentido** (não enfeite): CSS e SVG primeiro (`tw-animate-css` já existe; Web Animations e View Transitions do navegador quando suportado, com fallback); sem dependência pesada nova; **60 fps** em notebook comum e **sem travar o balcão em aparelho fraco** (mede no emulador com CPU reduzida do Playwright); `prefers-reduced-motion` desliga o não essencial; nunca bloquear clique nem atrasar ação (animação de 150 a 400 ms, interrompível). Gere as peças que faltarem no estilo do Ateliê (SVG à mão, Oficina GPT da VPS, ampliada) e registre no manifesto.
3. **Conexões entre páginas** (o pedido de condensar e ligar): varra o Admin inteiro e proponha **no MD, com justificativa, e aplique o que for seguro** (só navegação e composição, sem mexer em chamadas de API): (a) páginas que podem virar abas de uma só (ex.: telas pequenas ou com o mesmo público e os mesmos dados); (b) botões e atalhos que ligam fluxos que hoje se acham por menu (da reserva ao pagamento, ao check-in, ao CRM do cliente, ao faturamento; da ficha do cliente às reservas, ingressos e pulseiras dele; do PDV ao cliente; do lead à proposta e à reserva; do resultado à lista que o gerou); (c) paleta de comandos e busca global levando às telas e às ações; (d) "Voltar" e trilha de navegação coerentes; (e) um painel de início por perfil de usuário (balcão, festas, gestão) com os atalhos do dia. Rotas antigas **continuam** (redirecionamento, query preservada); permissões continuam valendo (página e botão só aparecem para quem pode).
4. **Regras desta rodada.** Só apresentação e navegação: **não** mude chamadas de `src/api`, chaves de query, validações, contratos de formulário, rotas de API, integração de pagamento, fluxo NFC (`src/lib/nfc`, `wristband-*`), nem textos de erro. Cada commit com linha em `admin/docs/eventos/REGISTRO_polimento.md` (hash, arquivos, o que mudou, como voltar).
5. **Testar sempre**: depois de cada bloco, `git diff origin/main -- admin/src/api admin/src/lib/nfc` (tem de estar sem mudança de rota ou contrato, ou com a mudança explicada), `varredura.mjs` nas rotas mexidas, `comparar.mjs` contra o estado de antes (nenhuma função a menos), capturas novas, `npx tsc --noEmit`, `npm test`, lint sem erro novo e o `next build`. O chat seguinte (Regressão de integrações) vai exercitar pagamento, totem de Avatar e NFC contra o seu resultado.

## 4. Painel (Vega)
A cada bloco: `node /home/sintetica/build/sintetica/agentes/grokbot/cli/bin/a2a.js progresso --current-step "Polimento imersivo: <bloco>" --state working --tool claude_code` (ambiente: `set -a; . ~/.a2a/env; set +a; export A2A_AGENT_SLUG=claude-code-vps`).

## 5. Entrega
`admin/docs/eventos/POLIMENTO.md`: lista de ideias (feitas e não feitas, com o porquê), antes × depois por tela (caminhos das capturas), mapa das conexões novas entre páginas, medições de fluidez, e o que ficou de fora. Commit.

## 6. Formato
Português na UI e nos docs; código no estilo do vizinho; commits com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## 7. Execução
Sem parar e sem perguntar; sem push (quem publica é o publicador da VPS).

## 8. Evitar
Tirar ou esconder função; trocar biblioteca; dependência pesada de animação; animação que atrasa o balcão ou ignora reduced-motion; select nativo onde o design usa o `Select`; cor fora dos tokens; criar regra, trava ou confirmação nova; mexer em pagamento, NFC ou rota de API.
