# `features/universo/` — a página `/universo`

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Todos os ambientes criativos num só mundo: a galáxia da frota e o mapa do Spider, ligados por portais reais. Contrato: `docs/integracoes/universo.md`; motor: `lib/universo/`.

| Arquivo | O que faz |
|---|---|
| `UniversoPagina.tsx` | a rota: junta os dados (frota, teia, logs, casos, tarefas, carteira), lê `?ambiente=` e `?foco=` |
| `Universo.tsx` | o palco: hospeda uma camada por ambiente, lê a câmera de quem está na tela a cada quadro, decide e roda a travessia (entrar, sair, saltar), menu retrátil, cartão de foco do portal, eventos para quem anima |
| `ambientes.tsx` | o único arquivo que importa a galáxia |
| `universo.module.css` | palco, camadas, brilho, anel do portal, véu da passagem, menu e foco |

Peças: `public/painel/universo/` (`portal-anel.webp`, `nebulosa-passagem.webp`, alfa de verdade, `scripts/pecas/universo.py`).
Conexões: `app/(painel)/universo/page.tsx`; `lib/viagem` (`definirEstado`, ambientes, sons); `features/spider/mapa/MapaDoSpider.tsx` (handle, `embutida`, `aoViajarPara`); `features/agentes/frota/GalaxiaDaFrota.tsx` (handle).

**Aranhas (03/11/2026):** o Universo hospeda o mapa do Spider e a galáxia, então as aranhas dele são as mesmas das duas telas, com o mesmo log e a mesma conexão (`features/spider/aranhas/ligacoes.ts`): sem log e conexão reais, a aranha não é desenhada.
