# public/painel/clientes — peças da seção Clientes (branch C2d)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Pasta | O que tem | Quem usa |
|---|---|---|
| `icones/` | 8 SVG escritos em código (contrato 11 §4: ícone de interface não se gera; a folha do Grok foi a referência), no traço dos ícones do A6 (viewBox 24, traço 1,5, `currentColor`): `etapa-entrada`, `etapa-em-contato`, `etapa-follow-up`, `etapa-em-proposta`, `etapa-fechado`, `temperatura-quente`, `temperatura-morno`, `temperatura-frio` | `features/clientes/pecas/Icones.tsx` |
| `vazios/` | 4 ilustrações geradas no Grok Imagine no traço das `empty-*` do A6 (fundo preto, somado à tela por `mix-blend-mode: screen`), em AVIF e WebP de 240 e 480 px: `empty-clients`, `empty-pipeline`, `empty-activities`, `empty-research` | `features/clientes/pecas/VazioDaSecao.tsx` |
| `marcas/` | 12 selos abstratos gerados no ChatGPT Images (sem texto, fundo transparente), `selo-NN-160` e `selo-NN-320` em AVIF (2 trilhas) e WebP (`yuva420p`) | `features/clientes/pecas/MarcaDoCliente.tsx` |

Descritores (gerador, prompt, tamanho real, original): `assets-src/clientes/`. Originais fora do Git: `C:\dev\_painel_assets_originais\clientes\`. Nada aqui leva texto.
