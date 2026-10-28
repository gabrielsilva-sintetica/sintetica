# `apps/painel/components/` — peças de interface do painel que não são de uma tela só

| Pasta | O que tem |
|---|---|
| `vega/` | O Vega nas telas: `IconeDoAgente` / `IconeDoEstado` (ícones do A6 pintados por máscara), `VazioDesenhado` (estados vazios com as ilustrações do A6), `PalcoDoAgente` (núcleo animado no chat), `useVegaDoChat` (liga o turno do chat ao humor do Vega) e o estilo `vega-no-painel.module.css` |
| `pwa/` | O painel como aplicativo instalado: `PwaDoPainel` (service worker, evento de instalação e cartão "Instale o Painel A2A" no celular e no tablet). Ver `pwa/README.md` |

Componentes de uma tela só ficam em `features/<tela>/`; primitivos e casca ficam em `packages/ui`.
