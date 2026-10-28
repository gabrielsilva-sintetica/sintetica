# public/painel/clientes — peças da seção Clientes (branch C2d)

| Pasta | O que tem | Quem usa |
|---|---|---|
| `icones/` | 8 SVG escritos em código (contrato 11 §4: ícone de interface não se gera; a folha do Grok foi a referência), no traço dos ícones do A6 (viewBox 24, traço 1,5, `currentColor`): `etapa-entrada`, `etapa-em-contato`, `etapa-follow-up`, `etapa-em-proposta`, `etapa-fechado`, `temperatura-quente`, `temperatura-morno`, `temperatura-frio` | `features/clientes/pecas/Icones.tsx` |
| `vazios/` | 4 ilustrações geradas no Grok Imagine no traço das `empty-*` do A6 (fundo preto, somado à tela por `mix-blend-mode: screen`), em AVIF e WebP de 240 e 480 px: `empty-clients`, `empty-pipeline`, `empty-activities`, `empty-research` | `features/clientes/pecas/VazioDaSecao.tsx` |
| `marcas/` | 12 selos abstratos gerados no ChatGPT Images (sem texto, fundo transparente), `selo-NN-160` e `selo-NN-320` em AVIF (2 trilhas) e WebP (`yuva420p`) | `features/clientes/pecas/MarcaDoCliente.tsx` |

Descritores (gerador, prompt, tamanho real, original): `assets-src/clientes/`. Originais fora do Git: `C:\dev\_painel_assets_originais\clientes\`. Nada aqui leva texto.
