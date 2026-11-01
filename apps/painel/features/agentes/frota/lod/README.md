# `features/agentes/frota/lod/` — motor de níveis de detalhe da galáxia

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Contrato (formato da pirâmide, manifesto, índice, limiares, corpo novo): `docs/integracoes/niveis-de-detalhe.md`. Estudo e decisões: `docs/diario/execucoes/GVI-motor-lod--MD_EXECUCAO.md`. Cortador e publicação: `scripts/pecas/piramide.py`.

| Arquivo | Para quê |
|---|---|
| `piramide.ts` | funções puras: `nivelParaTela`, `ladrilhosNaCaixa`, `porPrioridade`, `ancestral`/`oQueDesenhar` (o pai pronto cobre o filho que falta), `ladoMaximo`, URLs do bucket (`BASE_DO_LOD`, troca por `NEXT_PUBLIC_GALAXIA_LOD_URL`) |
| `carregador.ts` | `OrcamentoLRU` (descarta o mais antigo fora da tela), `CarregadorDeLadrilhos` (fila por prioridade, 6 juntos, cancela o que saiu da vista, um aviso por quadro), `baixarComDisco` (Cache API, depois rede; decodifica antes de entregar) |
| `motor.ts` | índice e manifestos (sem deploy), `avisarCamera` (a galáxia chama no `aplicar`), `registrarMedida`/`limiteDaVista` (o maior zoom que os corpos grandes na vista aguentam) |
| `CorpoEmNiveis.tsx` | o corpo na tela: a peça de sempre por baixo e, quando ela já esticaria, os ladrilhos do nível pedido, só os da vista; `limita={false}` no planeta e na superfície (eles têm o detalhe procedural); `ladrilhos={false}` só mede (o loop em vídeo ainda toca) |

## Achados
- Todo `<image>` que a câmera move leva `{...DECODIFICAR_NA_HORA}` (`components/pecas/decodificar.ts`, `decoding="sync"`): sem isso o Chrome e o WebView do Android 15 mostram o quadro sem a imagem depois do arraste (chat Galáxia no celular, `877c50d`).

## Conexões
- `components/pecas/PecaVisual.tsx`: `PecaNoSvg` usa o `Corpo` do `NivelDeDetalheContexto` (sem ele, fora da galáxia, nada muda).
- `GalaxiaDaFrota.tsx`: põe `Corpo: CorpoEmNiveis` no contexto, chama `avisarCamera` e usa `limiteDaVista` em `limites()`.
- `SuperficieDoPlaneta.tsx`: a base da superfície é `superficies/<textura>`.
- Teste: `tests/unit/galaxia-lod.test.ts`.
