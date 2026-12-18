# assets-src/clientes — descritores das peças da seção Clientes

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Um `.json` por peça, nos campos do contrato 11 §3. Cada peça também está na coleção `componentes` do Supabase com a chave `painel-clientes-<nome>`. Originais fora do Git: `C:\dev\_painel_assets_originais\clientes\`; derivados (≤ 5 MB) em `apps/painel/public/painel/clientes/`.

| Descritor | Gerador | Branch | Destino e uso |
|---|---|---|---|
| `heroi-textura-4k.json` | Gemini (Antigravity), 3840×2160 | C2c | ativo: fundo do herói de `ClienteDetalhe.tsx` |
| `vega-lendo-drive.json` | Gemini / Veo, 1280×720, loop 4 s | C2c | ativo: Vega no estado "atualizando" do botão "Atualizar com o Vega" |
| `selos-marca-a.json`, `selos-marca-b.json` | GPT (ChatGPT Images), pedido no método Prompt-Lens | C2d | ativo: `public/painel/clientes/marcas/` (`MarcaDoCliente`) |
| `empty-clients.json`, `empty-pipeline.json`, `empty-activities.json`, `empty-research.json` | Grok Imagine, pedido no método Prompt-Lens | C2d | ativo: `public/painel/clientes/vazios/` (`VazioDaSecao`) |
| `icones-esteira.json` | Grok Imagine | C2d | código: referência dos SVG de `public/painel/clientes/icones/` |
| `acoes-vega-e-radar.json` | Gemini (Antigravity `image-generator` + refinamento 512 px RGBA), PromptLens 8 blocos | `vps/clientes-acoes-arte` | ativo: `public/clientes/acoes/*.webp` (`IconeDaAcao` em `NegocioSheet.tsx` e `IconeDaFaixaDoRadar` em `RadarDoCrm.tsx`) |
