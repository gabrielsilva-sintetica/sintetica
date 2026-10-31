# Chat "IOCUS Admin · Fundação visual" (onda 1)

Leia antes `/home/sintetica/build/iocus-admin/briefs/_comum.md` e siga tudo dele.

## 1. Papel
Você define e aplica a base visual que os outros três chats vão usar nas telas: sistema de design, casca (sidebar, cabeçalho, cabeçalho de página), componentes de `src/components/ui`, autenticação e a página inicial do painel.

## 2. Objetivo
Um Admin que pareça irmão do WebApp e do site da IOCUS: cores, tipografia e formas do brandbook, com personalidade de parque (alegre, colorido nos lugares certos), mas denso e legível para trabalho de balcão o dia inteiro.

## 3. Passos
1. **Extrair a marca**: leia o brandbook (PDF), o tema do WebApp (`app/`) e do site (`site/`). Escreva `admin/docs/DESIGN_REMODELAGEM.md`: paleta (hex do brandbook, com papel de cada cor: primária, ação, destaque, sucesso/aviso/erro, fundos claro e escuro), tipografia (famílias e escala; se a fonte da marca for Google Font, use `next/font`), raios, sombras, espaçamento, densidade de tabela, ícones (lucide), uso dos elementos `.brand/ELEMENTOS` (onde entram: login, vazios, cabeçalho, início), movimento (durações, curvas, o que anima e o que não anima), e o **guia para os chats de telas** (como montar cabeçalho de página, cartões de KPI, tabelas, filtros, abas, diálogos, estados vazios/carregando/erro).
2. **Tokens**: reescreva `src/app/globals.css` (Tailwind v4 `@theme inline`, oklch ou hex) para claro e escuro. Copie para `admin/public/brand/` os SVG de elementos e logos que usar (mantenha os originais em `.brand/`).
3. **Componentes**: refine todos de `src/components/ui/*` (botão, cartão, input, select, tabela, diálogo, badge de status, skeleton, state-panel, alert-popup...) mantendo as mesmas props e exports. Crie os que faltam para os chats de tela (ex.: `kpi-card`, `section`, `toolbar`, `empty-state` com elemento da marca, `page-shell`), todos documentados no MD.
4. **Casca**: remodele `src/components/layout/*` (sidebar com grupos, ícones, estado ativo, recolher, versão mobile; cabeçalho; cabeçalho de página). A filtragem por `permission` e todos os itens de menu continuam iguais.
5. **Telas suas**: `(auth)/*` (login, esqueci a senha, redefinir, callback, acesso negado) e `(dashboard)/page.tsx` (início).
6. **Animações e elementos**: entrada de página, hover/press, skeleton com brilho, contadores de KPI, elementos da marca animados de leve no login e no início (SVG/CSS), tudo com `prefers-reduced-motion`.

## 4. Fronteira
Não edite páginas de outros chats (`pos`, `checkins`, `wristbands`, `participants`, `tickets`, `sales`, `bookings`, `nfc-test`, `parties`, `support`, `leads`, `customers`, `restaurants`, `results`, `finance`, `settings`, `team`, `audit`), exceto o que mudar sozinho por herdar tokens e componentes. Se um componente de página quebrar visualmente por causa da sua mudança, conserte a mudança na base, não a página.

Slug do MD de entrega: `fundacao`.
