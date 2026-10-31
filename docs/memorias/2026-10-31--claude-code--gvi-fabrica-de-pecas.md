# Fábrica de peças 4K da galáxia viva — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code · **Projeto/branch:** painel-a2a / `claude/gvi-fabrica-de-pecas-d8b06c`

## 1. Estado em uma tela
- `scripts/pecas/fabrica.py` é a linha de produção chamável por linha de comando (vista → base 4096 → ladrilhos 3×3 → detalhe img2img guiado na Oficina GPT → mescla coesa → alfa → `piramide.py cortar` → bucket `galaxia-lod`). `fabrica_lote.sh` roda várias peças juntas.
- Fila `assets-src/galaxia/pecas-gvi.json`: 25 peças (9 estações de seção da K2CON e do IOCUS, 8 de ação/camada, 8 corpos existentes que borravam). Na VPS a cópia viva está em `~/fabrica-repo` (logs e etapas em `~/.sintetica/fabrica/<id>/`).
- A máquina viva já chama a fábrica (`fabrica.py novo` + `tudo`).

## 2. Decisões e o porquê
- Coesão por **frequência**: a baixa frequência vem sempre da vista ampliada e só a alta do detalhe por ladrilho — o que se vê de longe é o que se encontra de perto (contrato §3, "pedaço 4K").
- Base por Lanczos quando há detalhe (ESRGAN na CPU leva 15–30 min por peça e a mescla jogaria fora o que ele acrescenta); ESRGAN só no recorte que ficou sem detalhe.
- Versão da fábrica = `AAAA-MM-DD` + `f` (a do motor-lod é `a`); recorte novo no mesmo dia sobe a letra, porque ladrilho publicado é imutável.
- Corpo das estações = `secoes/<projeto>--<seção>` com os slugs de `scripts/galaxia/secoes.json`.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- Oficina GPT: ~50 s por imagem; com anexo, a pasta de saída tem o anexo como `imagem-1` e a gerada como a última. Às vezes perde o Chrome (CDP 9223 recusado): o `detalhar` pede de novo até 3 rodadas.
- Gemini no navegador do app: Flash, 1024 px; imagem em `blob:` sai por canvas; em `lh3.googleusercontent.com` o canvas fica contaminado → navegar a aba até o endereço da imagem (`=s0`) e ler o canvas lá; o resultado grande cai num arquivo → `salvar_do_navegador.py`.
- Alfa `misto` para estação e nave (rampa curta de luminância + fresta pequena opaca + vão grande vazio + fora o que toca a borda); conferir em `conferir-magenta.jpg`.
- SSH: `pkill -f "<texto>"` com o mesmo texto do comando derruba a própria sessão (rodar por script em `/tmp`); Python em segundo plano com `-u`.
- Variáveis (nomes): `FABRICA_PASTA`, `FABRICA_FILA`, `FABRICA_UPSCALE`, `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`.

## 4. Como continuar (próximos passos exatos)
1. Estado: `ssh … 'cd ~/fabrica-repo && python3 scripts/pecas/fabrica.py fila'`.
2. Peça nova: `python3 scripts/pecas/fabrica.py novo --id … --corpo secoes/<p>--<s> --sujeito "…" --porque "…"` e `sh scripts/pecas/fabrica_lote.sh <id>`.
3. Refazer uma peça: apagar `final.png` da pasta dela e rodar `tudo` (versão sobe sozinha).

## 5. Pendências e riscos
- A arte das seções só aparece quando a `Base` de `EstacoesDoPlaneta` desenhar por `CorpoEmNiveis` (combinado com a frente agentes-em-acao).
- Loops das estações novas pedidos ao Estúdio Wan (Colab).

## 6. Ligações
`docs/diario/execucoes/GVI-fabrica-de-pecas--MD_EXECUCAO.md`, `docs/integracoes/niveis-de-detalhe.md`, `docs/integracoes/secoes-dos-projetos.md`, `[[oficina-gpt-na-vps]]`, `[[2026-10-31--claude-code--gvi-motor-lod]]`, `[[2026-10-31--claude-code--maquina-viva-galaxia]]`.
