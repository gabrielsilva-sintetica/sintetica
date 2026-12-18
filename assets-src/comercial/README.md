# assets-src/comercial — descritores das peças da carta comercial

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Um JSON por peça (gerador, prompt, variação escolhida, tratamento, derivados), no formato de `assets-src/galaxia/`.
Peças em `apps/painel/public/painel/comercial/`; método em `docs/integracoes/pecas-visuais.md`.

- `portal-de-salto.json`, `cargueiro.json` — portais de etapa e naves do funil (L1).
- `parte-proposta.json`, `parte-contrato.json`, `parte-contatos.json`, `parte-reunioes.json`, `parte-whatsapp.json`, `parte-atividades.json`, `parte-passo.json` — módulos orbitais do interior do negócio (L2), com prompt PromptLens em linha única e saídas em 512 px e 1024 px.
- `portal-de-salto.json` — portal de salto hiperespacial (etapa do funil).
- `cargueiro.json` — cargueiro mercante (negócio na rota comercial).
- `edwin.json` — drone gravador de bordo Edwin no L3 da equipe comercial.
- `astronauta.json` — comercial humano (astronauta em gravidade zero sem rosto definido) no L3 da equipe comercial.
