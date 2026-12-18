# `components/viagem/` — transição do shell, dobra e HUD

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | Para quê |
|---|---|
| `ViagemDoShell.tsx` | montado em `app/(painel)/layout.tsx`: intercepta links internos (View Transition entre páginas, prefetch ao pairar, barra de carga), registra `viajar` e encena a dobra no canvas por cima da tela |
| `HudDeAmbientes.tsx` | bússola de ambientes no meio da borda direita, retrátil (guardada no aparelho), sem texto fixo (nome só ao pairar), ponto pulsante quando há `?foco=`; atalhos Alt+1…3 (viaja) e Alt+H (recolhe) |
| `viagem.css` | animações da View Transition (barra lateral e topo ficam parados), barra de carga, véu da dobra, HUD e versão de movimento reduzido |

Sons: `viagemParte`, `viagemCruza`, `viagemChega`, `ambienteGalaxia|Spider|Universo`, `hudAbre|hudFecha` em `lib/sons.ts`. Contrato: `lib/viagem/README.md`. Peças: `scripts/pecas/viagem.py`.
