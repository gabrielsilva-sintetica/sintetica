# assets-src/clientes — peças visuais da seção Clientes

Peças geradas com o Gemini (faixa 4K e animação, Contrato 11 §1) para a seção Clientes do painel:

| Peça | Classe | Gerador | Resolução | Destino | Uso na tela |
|---|---|---|---|---|---|
| `heroi-textura-4k` | `hero-background` | Gemini (Antigravity) | 3840×2160 (4K) | Ativo | Fundo texturizado e iluminado do herói de `ClienteDetalhe.tsx` (`/clientes/<slug>`) |
| `vega-lendo-drive` | `button-loading-loop` | Gemini / Veo | 1280×720 (loop 4s) | Ativo | Animação do Vega no estado "atualizando" do botão "Atualizar com o Vega" |

## Originais e derivados
- Originais fora do Git: `C:\dev\_painel_assets_originais\clientes\`
- Derivados no Git (≤ 5 MB): `apps/painel/public/painel/clientes/`
- Registros na coleção `componentes` do Supabase: `painel-clientes-heroi-textura-4k` e `painel-clientes-vega-lendo-drive`.
