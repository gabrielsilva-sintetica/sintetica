# Comum a todos os chats da remodelagem do Admin IOCUS

## 1. Contexto
Você é um chat do Claude Code rodando na VPS da Sintetica, parte de uma frota que remodela o visual do **Admin da IOCUS Park** (parque indoor em Buritis; Admin = back-office Next.js 16 + Tailwind v4 + shadcn em `admin/`, usado pela equipe no balcão, no check-in com pulseira NFC, nas festas, no financeiro). Está em produção e é usado todo dia. Pedido do Gabriel (dono), na frase dele: "bastante liberdade para melhorar muito o visual; tudo deve seguir o brandbook da IOCUS, no estilo do WebApp e site; pode mexer em tudo e remodelar, desde que nenhuma função se perca e tudo continue perfeitamente funcional. NENHUMA FUNÇÃO PODE PARAR DE FUNCIONAR; tudo precisa se manter estável."

## 2. Fontes (leia nesta ordem, só o que precisar)
1. `AGENTS.md` da raiz e `admin/AGENTS.md` (invariantes: PII, dinheiro em centavos, camada `src/api`, permissões por `permission` no sidebar, typecheck/test verdes).
2. Brandbook: `.brand/BRANDBOOK/BRANDBOOK.pdf` (cores, tipografia, uso do logo, elementos), `.brand/LOGO/**`, `.brand/ELEMENTOS/SVG/*.svg` (formas da marca para usar em fundos, vazios, cabeçalhos, animações).
3. Estilo de referência: WebApp em `app/` (Expo/NativeWind: tema, cores, raios, componentes) e site em `site/` (Next.js: `globals.css`, seções, animações). O Admin deve parecer da mesma família.
4. Conhecimento de front-end da Sintetica (Distilla), em `/home/sintetica/build/sintetica/agentes/distilla/`: `DISTILLA.md` (polimento 5x), `CARTILHA.md`, `03_conhecimento/memorias/APLICACOES.md`, `03_conhecimento/design/README.md` e os tópicos que a tarefa pedir (`03_conhecimento/topicos/`: tokens, tipografia fluida, movimento com reduced-motion, tabelas densas, acessibilidade, performance). Aplique o método; não copie a marca da Sintetica.
5. O contrato de design da remodelagem: `admin/docs/DESIGN_REMODELAGEM.md` (escrito pelo chat Fundação; se você não é a Fundação, siga-o).

## 3. Regras de função (o que não pode quebrar)
- Mude apresentação, composição e hierarquia à vontade; **não mude** chamadas de `src/api/**`, chaves de query do TanStack, contratos de formulário (zod/react-hook-form), lógica de `src/lib/**` (exceto adicionar), guardas de rota e permissões, fluxo NFC (`src/lib/nfc`, `wristband-*`), PWA/manifest e textos de erro do mapa de erros.
- Toda ação que existia continua existindo e alcançável (botão, filtro, exportar, diálogo, atalho, link). Se mover de lugar, ela continua a um clique de onde fazia sentido. Rotas continuam as mesmas (redirecionamentos antigos mantidos).
- Tema claro e escuro continuam funcionando (`next-themes`). Mobile (375) e tablet (768) continuam usáveis: o Admin roda como PWA/APK no Android no check-in.
- `prefers-reduced-motion` desliga animação não essencial.

## 4. Como trabalhar
- Português nos textos de UI (já é pt-BR). Código no estilo do arquivo vizinho.
- Commits pequenos e descritivos na sua branch (`git commit`), autor já configurado. Mensagem termina com a linha `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Não faça push, não abra PR, não mexa na `main`: o orquestrador integra.
- Antes de encerrar, na pasta `admin/`: `npx tsc --noEmit`, `npm test` e `NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=x NEXT_PUBLIC_API_URL=https://api.iocuspark.com.br npx next build` têm de passar (base de hoje: tudo verde, 458 testes). Rode só no fim de cada bloco grande, não a cada edição.
- Se existir a bancada (`/home/sintetica/build/iocus-admin/bancada/LEIA.md`), use-a para abrir as telas com dado de teste e conferir em 1440, 768 e 375.

## 5. Entrega
Ao terminar, escreva `admin/docs/remodelagem/<seu-slug>.md` com: o que mudou por tela, cada função conferida (lista "função → onde está agora → como foi conferida"), o que ficou de fora e por quê. Commite.

## 6. Adendo do Gabriel (31/10): alto nível, elementos gerados, registro de reversão
Frase dele: "quero ALTO NÍVEL DE FRONTEND, gerando todo elemento necessário" e "salve ao decorrer de todo o processo um MD de toda modificação para facilitar undeploy/voltar versão".
- **Alto nível**: o padrão é produto de ponta (Linear, Stripe, Vercel, apps de parque premium), não "shadcn com outra cor". Polimento 5x da Distilla em cada tela: (1) hierarquia e grade, (2) tipografia e números tabulares, (3) cor e profundidade (camadas, sombras suaves, gradientes da marca com parcimônia), (4) movimento (entrada escalonada, transições de estado, feedback de toque, contadores), (5) detalhe (foco visível, vazios ilustrados, skeletons fiéis ao layout, microcopy). Releia a tela pronta e faça a 5ª passada de verdade.
- **Elementos**: use as ilustrações e peças do Ateliê em `admin/public/brand/` (manifesto `admin/public/brand/ELEMENTOS.md`, na branch de integração quando o Ateliê terminar). Falta uma peça? Faça em SVG/CSS à mão com as formas de `.brand/ELEMENTOS`, ou anote no MD de entrega o prompt PromptLens dela como "pedido ao Ateliê".
- **Registro de mudanças (obrigatório, durante o trabalho)**: a cada commit, acrescente uma linha em `admin/docs/remodelagem/REGISTRO_<seu-slug>.md` (crie se não existir; um arquivo por chat, para não dar conflito): `| hash curto | arquivos | o que mudou | como voltar |` (o "como voltar" é `git revert <hash>` ou o arquivo original a restaurar). O orquestrador junta os registros e as mesclas em `admin/docs/remodelagem/REGISTRO_DE_MUDANCAS.md`.
- Execução sem parar: não pergunte nada a ninguém; decida pelo contrato e pelo brandbook e registre a decisão.

## 7. Evitar
- Remover ou esconder função, campo, coluna, filtro, ação ou mensagem de estado (vazio, carregando, erro).
- Trocar biblioteca, adicionar dependência pesada de animação (prefira CSS e SVG; `tw-animate-css` já existe), mexer em backend, migrations, `app/` ou `site/`.
- `select` nativo onde o design já usa o `Select` do shadcn; cores fora dos tokens; texto cinza claro sem contraste (AA no mínimo).
- Criar regra, trava, confirmação ou restrição que não existia.
