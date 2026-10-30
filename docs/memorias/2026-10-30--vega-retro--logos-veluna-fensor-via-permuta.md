# Logos reais nos planetas de Veluna, FENSOR e Via Permuta — memória do agente

- **Data:** 2026-10-30 · **Agente:** grok-vega-retro (VEGA Retro) · **Projeto/branch:** painel-a2a / `retro/pecas-veluna-fensor-via-permuta` (comando A2A `27131fc9`)

## 1. Estado em uma tela
- **FENSOR** (`fensor`): símbolo real (a seta/"D" verde) gravado no planeta. Fonte: site oficial `www.fensorescola.com.br` (Wix), imagem `Cores-vertical.png` (`static.wixstatic.com/media/228362_7da0701a012049baa1756cfca9933990~mv2.png`, 501×227, símbolo + nome), recorte `0,0,1,0.53` (só o símbolo), modo `alfa`. Confere com `fensor.com.br/img/logo.png` e o favicon de `fensor.com.br` (mesmo símbolo; FENSOR Tecnologia e Gestão, Vila da Serra, Nova Lima, a mesma do cadastro do cliente). Saída `apps/painel/public/painel/projetos/fensor.png`.
- **Via Permuta** (`via-permuta`): símbolo real (hexágono de fitas laranja e preto) gravado no planeta. Fonte: site oficial `comprecomvp.com.br`, `wp-content/uploads/2023/01/logo1.svg` (só o símbolo; o `logo.svg` traz símbolo + "Via Permuta"), renderizado a 1024 px com cairosvg, modo `alfa` (a silhueta inteira; o modo `claro` sobre preto deixaria só as três fitas laranja). O mesmo símbolo está em `viapermutamarketing-eng/claude-via-permuta` (`public/assets/logo-icon.png`), o CRM da Via Permuta. Saída `apps/painel/public/painel/projetos/via-permuta.png`.
- **Veluna** (`veluna`): **sem marca real achável**; planeta sem selo. Pendência e lista de onde se procurou em `contexto/projetos/veluna.md` (Riscos, item 11). Pedido ao Grok Machine para olhar o Drive e o disco do Windows (comando `b046e029`).
- `LOGO_DO_PROJETO` (`apps/painel/features/agentes/frota/galaxia.ts`) ganhou `fensor` e `via-permuta` (as chaves dos planetas são os slugs de `painel.projects`: `veluna`, `fensor`, `via-permuta`).
- Sem planeta próprio por ora (pedido do Gabriel).

## 2. Decisões e o porquê
- Símbolo, não o nome escrito (pecas-visuais §5).
- Via Permuta em `alfa`: a silhueta do hexágono com o furo do centro é a forma reconhecível; o relevo do filtro `LogoGravada` faz o resto.
- Veluna-Plataforma só tem o favicon padrão do Next: não é logo (Gabriel). Homônimos na web (velunacorp.com, veluna34.netlify.app) não são a Veluna da Sintetica.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- `pip install` no sistema é bloqueado (PEP 668): usar venv (`python3 -m venv /workspace/logos/venv && venv/bin/pip install cairosvg pillow`) para renderizar SVG.
- O `comprecomvp.com.br` responde 406 ao `curl` sem User-Agent de navegador; com UA de Chrome dá 200.
- Site Wix: as imagens originais saem tirando o sufixo `/v1/fill/...` da URL do `static.wixstatic.com`.
- Os testes do painel precisam do Node 24 (`/usr/local/bin/node`); o `node` do `~/.local/bin` é o 20 e o vitest quebra no undici.
- CLI a2a 1.4.0 em `/workspace/sintetica-wt/cli-1.4.0/agentes/grokbot/cli`: faltava `npm install` (ajv); `a2a progresso --state` aceita `working|waiting|blocked|idle|limit_reached|error` (não `running`).
- Conferir PNG branco em fundo transparente: compor sobre fundo escuro antes de abrir (o visualizador mostra branco sobre branco).

## 4. Como continuar (próximos passos exatos)
1. Se o Grok Machine achar a marca da Veluna: `python scripts/pecas/marca_do_projeto.py veluna <arquivo> <modo> [recorte]`, chave `veluna` em `LOGO_DO_PROJETO`, branch `retro/<assunto>`, aviso antes e depois, push na `main`.

## 5. Pendências e riscos
- Veluna sem logo (acima).
- O símbolo da FENSOR vem de uma imagem de 171×104 px no site (ampliado para 430 px): suficiente para o selo; se aparecer o vetor oficial, refazer.

## 6. Ligações
`docs/integracoes/pecas-visuais.md` §5, `scripts/pecas/marca_do_projeto.py`, `contexto/projetos/veluna.md`, `[[2026-10-30--claude-code--galaxia-pagina-inicial]]`.
