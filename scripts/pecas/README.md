# `scripts/pecas/` — tratamento das peças visuais geradas por IA

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Fluxo completo e ordem dos geradores: `docs/integracoes/pecas-visuais.md`.

| Arquivo | Para quê |
|---|---|
| `musica_em_lote.py` | trilhas em lote no Lyria (12 famílias gerais + 12 famílias por área da plataforma, `AREAS`, × 4 variações; mapa rota → família em `apps/painel/lib/trilha-areas.ts`, 5 min cada, várias sessões juntas), AAC 80k nivelado, enviadas ao bucket público `trilhas` do Supabase Storage (cache de 1 ano) e listadas em `apps/painel/lib/trilhas-geradas.json`; roda em partes (pula o que já está na lista) |
| `salvar_do_navegador.py` | grava em disco a imagem ou o vídeo (data URL) que a ferramenta do navegador salvou num arquivo de resultado: é como as peças saem do ChatGPT e do Grok sem download nem confirmação |
| `fonte_quadrada.py` | original do GPT (fundo preto, resolução cheia) → fonte 1080 para o Grok + imagem parada transparente + máscara do corpo, com o mesmo enquadramento; tira fragmentos soltos; `--disco` / `--sem-disco` separam peças da mesma folha |
| `loop_fechar.sh` | fecha o loop de um MP4/WebM do Wan 2.2 ou do Gemini Omni por `pingpong` (`reverse` + `trim` + `concat`, sem repetir as pontas) ou `xfade` (`trim` + `xfade=transition=fade`), reencodando em H.264 sem perda visível (CRF ≤ 18, padrão 16), e mede o SSIM entre o primeiro e o último quadro antes e depois |
| `alfa.sh` | loop de fundo preto (Grok, Veo) → WebM VP9 com alfa de verdade; máscara de limpeza e máscara do corpo opcionais |
| `fundo_limpo.sh` + `limpar_fundo.py` | limpa blocos de ruído colorido de baixa luminância no fundo preto (Wan 2.2 5B nos últimos quadros) antes do `alfa.sh`: zera pixels abaixo de um limiar de luminância Rec.709 fora de `<peca>-corpo.png` (`fonte_quadrada.py`) sem escurecer o metal da peça |
| `maior_objeto.py` | mantém só o maior objeto de uma imagem já pronta (tira lasca de peça vizinha) e grava a máscara para o vídeo |
| `gerar_ceu_camadas.py` | céu da galáxia em três camadas emendáveis (poeira, nebulosa, partículas) gerado por código, (Antigravity, rodada 2; a galáxia agora usa o céu em vetor `features/agentes/frota/ceu.ts`, estas imagens seguem na tela Comercial) |
| `asteroides.py` | folha 3x3 de asteroides do Gemini Pro (fundo preto) → 9 peças WebP com alfa de verdade (silhueta, não luminância: a rocha é escura) + versões de 256 px, para o cinturão da galáxia (`CinturaoDeAsteroides.tsx`) |
| `superficies.py` | originais da superfície de planeta (Gemini Pro, 2048 px) → `superficie-N.webp` (1536) + mini 256; `--previa` mostra cada peça num círculo (a tela recorta em círculo, sem alfa) |
| `musica_lyria.py` | trilhas da plataforma geradas no Gemini (Lyria RealTime, plano gratuito): `python scripts/pecas/musica_lyria.py <trilha> <saida.wav> [segundos]`, trilhas em `TRILHAS` |
| `trilha.sh` | WAV gerado → faixa AAC nivelada em −20 LUFS; `--loop` faz o fim se fundir no começo (tema da galáxia) |
| `corpo_mascara.py` | máscara do corpo (5º argumento do `alfa.sh`) no mesmo enquadramento da original, sem recortar: para loops do Wan, que animam a imagem inteira |
| `drive_baixar.py` | par do `drive_subir.py`: baixa os arquivos de uma pasta do Drive do painel, com `--mover-para` e `--nomes` (troca de peças com a VM do Colab) |
| `drive_subir.py` | sobe vídeos e imagens das peças a uma pasta do Drive do painel (cria a pasta, substitui o mesmo nome), só biblioteca padrão: é onde fica o peso que não vai ao Git |
| `wan_colab.sh` + `wan_colab_vm.py` | imagem parada (fundo preto) → loop MP4 pelo **Wan 2.2 TI2V-5B numa T4 do Colab**, tudo por comando pelo CLI `colab` no WSL (cria a sessão, instala, envia, roda, baixa, desliga); depois `alfa.sh`. Teste, tempos e defeitos em `docs/integracoes/videos-gratis-e-wan.md`. Para lote com log e retomada, prefira a receita do runner `agentes/colab/receitas/WAN.md` (fp16, 4x mais rápida) |
| `brandbook.py` | desenha a folha da marca do Vega (`docs/marca/brandbook-referencia.png`) que vai anexada nos pedidos ao GPT |
| `partes_comercial.py` | sintetiza os módulos orbitais das partes do interior do Comercial (`parte-{proposta,contrato,contatos,reunioes,whatsapp,atividades,passo}`), no estilo das estações do porto (casco de metal grafite escuro com luz violeta e verde-água e núcleo 3D holográfico), gerando WebP com alfa em 1024 px e 512 px + fontes 1080 px em `apps/painel/public/painel/comercial/` |
| `fabrica.py` + `fabrica_lote.sh` | **fábrica de peças 4K da galáxia viva** (GVI, frente 4): fila `assets-src/galaxia/pecas-gvi.json` → vista geral (Oficina GPT pela fila da VPS ou Worker do navegador) → base 4096 → recortes 3×3 com sobra → detalhe de cada recorte por img2img guiado (recorte anexado à Oficina) → mescla coesa (baixa frequência da vista + detalhe, bordas em rampa, ESRGAN só onde falta) → alfa `misto` → `piramide.py cortar` → bucket `galaxia-lod`. Chamável pela máquina viva (`novo`, `tudo`; última linha em JSON). Técnica e achados: `docs/diario/execucoes/GVI-fabrica-de-pecas--MD_EXECUCAO.md` |

## Vídeo grátis (estudo de 31/10)
`docs/integracoes/videos-gratis-e-wan.md` diz qual gerador usar para cada tipo de animação (código, Wan no Colab, Grok, Gemini Omni no navegador) e como repetir. Exemplo pequeno: `assets-src/videos-teste/vega-omni-loop.webm`.

## Conexões
Grava em `apps/painel/public/painel/galaxia/` (e `fontes/`); originais e máscaras em `C:\dev\_painel_assets_originais\` (fora do Git); a tela lê pelo `apps/painel/components/pecas/catalogo.ts`.
